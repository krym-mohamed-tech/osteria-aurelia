<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\PaymentTransaction;
use App\Models\RestaurantSetting;
use App\Notifications\OrderCreatedNotification;
use App\Notifications\OrderStatusChangedNotification;
use App\Services\OrderPricingService;
use App\Services\StripePaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function preview(Request $request, OrderPricingService $pricing): JsonResponse
    {
        $validated = $request->validate([
            'order_type' => ['required', 'in:delivery,pickup'],
            'coupon_code' => ['nullable', 'string', 'max:50'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
            'items.*.option_value_ids' => ['nullable', 'array'],
            'items.*.special_instructions' => ['nullable', 'string', 'max:255'],
        ]);

        $calc = $pricing->calculate(
            $validated['items'],
            $validated['order_type'],
            $validated['coupon_code'] ?? null
        );

        return response()->json([
            'subtotal' => $calc['subtotal'],
            'delivery_fee' => $calc['delivery_fee'],
            'discount_amount' => $calc['discount_amount'],
            'total' => $calc['total'],
            'coupon_code' => $calc['coupon']?->code,
            'items' => $calc['items'],
        ]);
    }

    public function store(
        Request $request,
        OrderPricingService $pricing,
        StripePaymentService $stripeService
    ): JsonResponse {
        $validated = $request->validate([
            'order_type' => ['required', 'in:delivery,pickup'],
            'payment_method' => ['required', 'in:stripe_card,apple_pay,google_pay,cash_on_delivery,cash_on_pickup'],
            'address_id' => ['nullable', 'integer'],
            'coupon_code' => ['nullable', 'string', 'max:50'],
            'is_scheduled' => ['boolean'],
            'scheduled_at' => ['nullable', 'date', 'after:now'],
            'customer_notes' => ['nullable', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
            'items.*.option_value_ids' => ['nullable', 'array'],
            'items.*.special_instructions' => ['nullable', 'string', 'max:255'],
        ]);

        $user = $request->user();
        $isIt = app()->getLocale() === 'it';

        if ($validated['order_type'] === 'delivery' && $validated['payment_method'] === 'cash_on_pickup') {
            throw ValidationException::withMessages([
                'payment_method' => [$isIt ? 'Metodo di pagamento non valido per la consegna.' : 'Invalid payment method for delivery.'],
            ]);
        }

        if ($validated['order_type'] === 'pickup' && $validated['payment_method'] === 'cash_on_delivery') {
            throw ValidationException::withMessages([
                'payment_method' => [$isIt ? 'Metodo di pagamento non valido per il ritiro.' : 'Invalid payment method for pickup.'],
            ]);
        }

        $addressSnapshot = null;
        if ($validated['order_type'] === 'delivery') {
            $address = Address::where('user_id', $user->id)
                ->find($validated['address_id'] ?? null);

            if (!$address) {
                throw ValidationException::withMessages([
                    'address_id' => [$isIt ? 'Seleziona un indirizzo di consegna valido.' : 'Please select a valid delivery address.'],
                ]);
            }

            $addressSnapshot = $address->only([
                'label', 'recipient_name', 'phone', 'street_line_1',
                'street_line_2', 'city', 'postal_code', 'country', 'delivery_notes',
            ]);
        }

        $result = DB::transaction(function () use ($validated, $user, $addressSnapshot, $pricing, $stripeService) {
            $calc = $pricing->calculate(
                $validated['items'],
                $validated['order_type'],
                $validated['coupon_code'] ?? null
            );

            if ($calc['coupon']) {
                $calc['coupon']->increment('used_count');
            }

            $isCash = in_array($validated['payment_method'], ['cash_on_delivery', 'cash_on_pickup'], true);
            $autoConfirmCash = (bool) RestaurantSetting::getValue('auto_confirm_cash_orders', true);
            $initialStatus = ($isCash && $autoConfirmCash) ? Order::STATUS_CONFIRMED : Order::STATUS_PENDING;

            $order = Order::create([
                'order_number' => 'OA-'.strtoupper(Str::random(8)),
                'user_id' => $user->id,
                'order_type' => $validated['order_type'],
                'status' => $initialStatus,
                'payment_method' => $validated['payment_method'],
                'payment_status' => 'pending',
                'subtotal' => $calc['subtotal'],
                'delivery_fee' => $calc['delivery_fee'],
                'discount_amount' => $calc['discount_amount'],
                'total' => $calc['total'],
                'coupon_id' => $calc['coupon']?->id,
                'coupon_code' => $calc['coupon']?->code,
                'is_scheduled' => (bool) ($validated['is_scheduled'] ?? false),
                'scheduled_at' => !empty($validated['is_scheduled']) ? $validated['scheduled_at'] : null,
                'delivery_address_snapshot' => $addressSnapshot,
                'customer_notes' => $validated['customer_notes'] ?? null,
                'auto_confirmed' => ($isCash && $autoConfirmCash),
                'confirmed_at' => ($isCash && $autoConfirmCash) ? now() : null,
            ]);

            foreach ($calc['items'] as $item) {
                $order->items()->create($item);
            }

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'from_status' => null,
                'to_status' => $initialStatus,
                'changed_by' => $user->id,
                'note' => $initialStatus === Order::STATUS_CONFIRMED ? 'Order placed and auto-confirmed' : 'Order placed',
                'created_at' => now(),
            ]);

            $paymentData = null;
            if (!$isCash && $calc['total'] > 0) {
                $paymentData = $stripeService->createPaymentIntent(
                    $order,
                    $calc['total'],
                    $validated['payment_method'],
                    $user->id
                );
            } else {
                PaymentTransaction::create([
                    'payable_type' => $order->getMorphClass(),
                    'payable_id' => $order->id,
                    'user_id' => $user->id,
                    'provider' => 'cash',
                    'payment_method' => $validated['payment_method'],
                    'amount' => $calc['total'],
                    'currency' => 'eur',
                    'status' => 'pending',
                ]);
            }

            return [
                'order' => $order->load(['items', 'statusHistories']),
                'payment' => $paymentData,
            ];
        });

        $user->notify(new OrderCreatedNotification($result['order']));

        return response()->json([
            'order' => $result['order'],
            'client_secret' => $result['payment']['client_secret'] ?? null,
            'payment_intent_id' => $result['payment']['payment_intent_id'] ?? null,
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $orders = $request->user()
            ->orders()
            ->with(['items', 'statusHistories'])
            ->latest()
            ->paginate(15);

        return response()->json($orders);
    }

    public function show(Request $request, string $orderNumber): JsonResponse
    {
        $order = $request->user()
            ->orders()
            ->with(['items.product', 'statusHistories', 'paymentTransactions'])
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        return response()->json(['order' => $order]);
    }

    public function track(Request $request, string $orderNumber): JsonResponse
    {
        $order = Order::with(['items', 'statusHistories'])
            ->where('order_number', $orderNumber)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        return response()->json(['order' => $order]);
    }

    public function cancel(Request $request, string $orderNumber): JsonResponse
    {
        $order = $request->user()
            ->orders()
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $isIt = app()->getLocale() === 'it';

        if (!$order->canBeCancelledByCustomer()) {
            return response()->json([
                'message' => $isIt
                    ? 'Non è più possibile annullare questo ordine perché la preparazione è già iniziata.'
                    : 'This order can no longer be cancelled because preparation has already started.',
            ], 422);
        }

        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($order, $request, $validated) {
            $oldStatus = $order->status;
            $order->update([
                'status' => Order::STATUS_CANCELLED,
                'cancelled_at' => now(),
                'cancellation_reason' => $validated['reason'] ?? 'Cancelled by customer',
            ]);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'from_status' => $oldStatus,
                'to_status' => Order::STATUS_CANCELLED,
                'changed_by' => $request->user()->id,
                'note' => $validated['reason'] ?? 'Cancelled by customer',
                'created_at' => now(),
            ]);

            $order->user?->notify(new OrderStatusChangedNotification($order, $oldStatus, Order::STATUS_CANCELLED));
        });

        return response()->json([
            'message' => $isIt ? 'Ordine annullato con successo.' : 'Order cancelled successfully.',
            'order' => $order->fresh(['items', 'statusHistories']),
        ]);
    }
}
