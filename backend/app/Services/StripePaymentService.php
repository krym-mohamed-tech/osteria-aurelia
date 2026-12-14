<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\PaymentTransaction;
use App\Models\Reservation;
use App\Notifications\OrderStatusChangedNotification;
use App\Notifications\PaymentConfirmedNotification;
use App\Notifications\ReservationStatusNotification;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Stripe\StripeClient;

class StripePaymentService
{
    private StripeClient $stripe;

    public function __construct()
    {
        $this->stripe = new StripeClient(config('services.stripe.secret') ?: 'sk_test_placeholder');
    }

    public function createPaymentIntent(Model $payable, float $amount, string $paymentMethod, ?int $userId = null): array
    {
        // Prevent duplicate pending/succeeded PaymentIntent for same payable
        $existing = PaymentTransaction::where('payable_type', $payable->getMorphClass())
            ->where('payable_id', $payable->getKey())
            ->whereIn('status', ['pending', 'succeeded'])
            ->first();

        if ($existing && $existing->stripe_payment_intent_id) {
            $intent = $this->stripe->paymentIntents->retrieve($existing->stripe_payment_intent_id);
            return [
                'transaction' => $existing,
                'client_secret' => $intent->client_secret,
                'payment_intent_id' => $intent->id,
            ];
        }

        $currency = strtolower((string) config('services.stripe.currency', 'eur'));
        $amountCents = (int) round($amount * 100);

        $reference = $payable instanceof Order
            ? $payable->order_number
            : ($payable instanceof Reservation ? $payable->reservation_code : (string) $payable->getKey());

        $intent = $this->stripe->paymentIntents->create(
            [
                'amount' => $amountCents,
                'currency' => $currency,
                'automatic_payment_methods' => ['enabled' => true],
                'metadata' => [
                    'payable_type' => $payable->getMorphClass(),
                    'payable_id' => (string) $payable->getKey(),
                    'reference' => $reference,
                ],
            ],
            [
                'idempotency_key' => 'pi_'.$payable->getMorphClass().'_'.$payable->getKey().'_'.$amountCents,
            ]
        );

        $transaction = PaymentTransaction::create([
            'payable_type' => $payable->getMorphClass(),
            'payable_id' => $payable->getKey(),
            'user_id' => $userId,
            'provider' => 'stripe',
            'payment_method' => $paymentMethod,
            'stripe_payment_intent_id' => $intent->id,
            'amount' => $amount,
            'currency' => $currency,
            'status' => 'pending',
            'metadata' => ['reference' => $reference],
        ]);

        return [
            'transaction' => $transaction,
            'client_secret' => $intent->client_secret,
            'payment_intent_id' => $intent->id,
        ];
    }

    public function verifyAndFinalizePaymentIntent(string $paymentIntentId): PaymentTransaction
    {
        $intent = $this->stripe->paymentIntents->retrieve($paymentIntentId);
        $transaction = PaymentTransaction::where('stripe_payment_intent_id', $paymentIntentId)->firstOrFail();

        if ($intent->status === 'succeeded') {
            return $this->markTransactionSucceeded(
                $transaction,
                is_string($intent->latest_charge) ? $intent->latest_charge : null
            );
        }

        if (in_array($intent->status, ['canceled', 'requires_payment_method'], true) && $intent->last_payment_error) {
            return $this->markTransactionFailed(
                $transaction,
                $intent->last_payment_error->message ?? 'Payment failed'
            );
        }

        return $transaction;
    }

    public function markTransactionSucceeded(PaymentTransaction $transaction, ?string $chargeId = null): PaymentTransaction
    {
        return DB::transaction(function () use ($transaction, $chargeId) {
            $locked = PaymentTransaction::whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            // Idempotency guard: never process twice
            if ($locked->status === 'succeeded') {
                return $locked;
            }

            $locked->update([
                'status' => 'succeeded',
                'stripe_charge_id' => $chargeId ?? $locked->stripe_charge_id,
                'paid_at' => now(),
                'failure_reason' => null,
            ]);

            $payable = $locked->payable;

            if ($payable instanceof Order) {
                $oldStatus = $payable->status;
                $newStatus = $oldStatus === Order::STATUS_PENDING ? Order::STATUS_CONFIRMED : $oldStatus;

                $payable->update([
                    'payment_status' => 'paid',
                    'status' => $newStatus,
                    'auto_confirmed' => $oldStatus === Order::STATUS_PENDING,
                    'confirmed_at' => $payable->confirmed_at ?? now(),
                ]);

                if ($oldStatus !== $newStatus) {
                    OrderStatusHistory::create([
                        'order_id' => $payable->id,
                        'from_status' => $oldStatus,
                        'to_status' => $newStatus,
                        'note' => 'Auto-confirmed upon Stripe payment verification',
                        'created_at' => now(),
                    ]);
                    $payable->user?->notify(new OrderStatusChangedNotification($payable, $oldStatus, $newStatus));
                }

                $payable->user?->notify(new PaymentConfirmedNotification($locked));
            } elseif ($payable instanceof Reservation) {
                $payable->update([
                    'deposit_status' => 'paid',
                    'status' => 'confirmed',
                    'confirmed_at' => $payable->confirmed_at ?? now(),
                ]);

                if ($payable->user) {
                    $payable->user->notify(new PaymentConfirmedNotification($locked));
                    $payable->user->notify(new ReservationStatusNotification($payable));
                }
            }

            return $locked->fresh();
        });
    }

    public function markTransactionFailed(PaymentTransaction $transaction, string $reason): PaymentTransaction
    {
        return DB::transaction(function () use ($transaction, $reason) {
            $locked = PaymentTransaction::whereKey($transaction->id)->lockForUpdate()->firstOrFail();
            if ($locked->status === 'succeeded') {
                return $locked;
            }

            $locked->update([
                'status' => 'failed',
                'failure_reason' => $reason,
            ]);

            $payable = $locked->payable;
            if ($payable instanceof Order && $payable->payment_status !== 'paid') {
                $payable->update(['payment_status' => 'failed']);
            } elseif ($payable instanceof Reservation && $payable->deposit_status !== 'paid') {
                $payable->update(['deposit_status' => 'failed']);
            }

            return $locked->fresh();
        });
    }

    public function markTransactionRefunded(PaymentTransaction $transaction): PaymentTransaction
    {
        return DB::transaction(function () use ($transaction) {
            $locked = PaymentTransaction::whereKey($transaction->id)->lockForUpdate()->firstOrFail();
            $locked->update(['status' => 'refunded']);

            $payable = $locked->payable;
            if ($payable instanceof Order) {
                $payable->update(['payment_status' => 'refunded']);
            } elseif ($payable instanceof Reservation) {
                $payable->update(['deposit_status' => 'refunded']);
            }

            return $locked->fresh();
        });
    }
}
