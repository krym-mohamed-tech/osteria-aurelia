<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PaymentTransaction;
use App\Services\StripePaymentService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Webhook;

class StripeWebhookController extends Controller
{
    public function handle(Request $request, StripePaymentService $stripeService): Response
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature', '');
        $webhookSecret = config('services.stripe.webhook_secret');

        try {
            $event = Webhook::constructEvent($payload, $sigHeader, $webhookSecret);
        } catch (\UnexpectedValueException $e) {
            return response('Invalid payload', 400);
        } catch (SignatureVerificationException $e) {
            return response('Invalid signature', 400);
        }

        switch ($event->type) {
            case 'payment_intent.succeeded':
                $intent = $event->data->object;
                $transaction = PaymentTransaction::where('stripe_payment_intent_id', $intent->id)->first();
                if ($transaction) {
                    $stripeService->markTransactionSucceeded(
                        $transaction,
                        is_string($intent->latest_charge ?? null) ? $intent->latest_charge : null
                    );
                }
                break;

            case 'payment_intent.payment_failed':
                $intent = $event->data->object;
                $transaction = PaymentTransaction::where('stripe_payment_intent_id', $intent->id)->first();
                if ($transaction) {
                    $reason = $intent->last_payment_error->message ?? 'Payment failed';
                    $stripeService->markTransactionFailed($transaction, $reason);
                }
                break;

            case 'charge.refunded':
                $charge = $event->data->object;
                $intentId = $charge->payment_intent ?? null;
                if ($intentId) {
                    $transaction = PaymentTransaction::where('stripe_payment_intent_id', $intentId)->first();
                    if ($transaction) {
                        $stripeService->markTransactionRefunded($transaction);
                    }
                }
                break;

            default:
                Log::info('Unhandled Stripe webhook event: '.$event->type);
        }

        return response('Webhook handled', 200);
    }
}
