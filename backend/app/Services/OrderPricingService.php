<?php

namespace App\Services;

use App\Models\Coupon;
use App\Models\Product;
use App\Models\ProductOptionValue;
use App\Models\RestaurantSetting;
use Illuminate\Validation\ValidationException;

class OrderPricingService
{
    public function calculate(array $itemsInput, string $orderType, ?string $couponCode = null): array
    {
        if (empty($itemsInput)) {
            throw ValidationException::withMessages([
                'items' => [app()->getLocale() === 'it' ? 'Il carrello è vuoto.' : 'Your cart is empty.'],
            ]);
        }

        $subtotal = 0.0;
        $resolvedItems = [];

        foreach ($itemsInput as $index => $itemInput) {
            $product = Product::with(['options.values'])->find($itemInput['product_id'] ?? null);

            if (!$product || !$product->is_available) {
                $msg = app()->getLocale() === 'it'
                    ? 'Uno dei prodotti selezionati non è al momento disponibile.'
                    : 'One of the selected products is currently unavailable.';
                throw ValidationException::withMessages(["items.{$index}" => [$msg]]);
            }

            $quantity = max(1, (int) ($itemInput['quantity'] ?? 1));
            $selectedValueIds = array_map('intval', $itemInput['option_value_ids'] ?? []);

            // Validate required options
            foreach ($product->options as $option) {
                $validValueIds = $option->values->where('is_available', true)->pluck('id')->all();
                $chosenForOption = array_values(array_intersect($selectedValueIds, $validValueIds));

                if ($option->is_required && empty($chosenForOption)) {
                    $optName = app()->getLocale() === 'it' ? $option->name_it : $option->name_en;
                    $msg = app()->getLocale() === 'it'
                        ? "Seleziona un'opzione obbligatoria per: {$optName}"
                        : "Please select a required option for: {$optName}";
                    throw ValidationException::withMessages(["items.{$index}.options" => [$msg]]);
                }

                if ($option->type === 'single' && count($chosenForOption) > 1) {
                    $optName = app()->getLocale() === 'it' ? $option->name_it : $option->name_en;
                    $msg = app()->getLocale() === 'it'
                        ? "Puoi selezionare una sola scelta per: {$optName}"
                        : "You can only select one choice for: {$optName}";
                    throw ValidationException::withMessages(["items.{$index}.options" => [$msg]]);
                }
            }

            $optionsSnapshot = [];
            $optionsTotalPerUnit = 0.0;

            if (!empty($selectedValueIds)) {
                $values = ProductOptionValue::with('option')
                    ->whereIn('id', $selectedValueIds)
                    ->where('is_available', true)
                    ->whereHas('option', fn ($q) => $q->where('product_id', $product->id))
                    ->get();

                foreach ($values as $val) {
                    $modifier = (float) $val->price_modifier;
                    $optionsTotalPerUnit += $modifier;
                    $optionsSnapshot[] = [
                        'option_id' => $val->product_option_id,
                        'option_name_it' => $val->option->name_it,
                        'option_name_en' => $val->option->name_en,
                        'value_id' => $val->id,
                        'value_name_it' => $val->name_it,
                        'value_name_en' => $val->name_en,
                        'price_modifier' => $modifier,
                    ];
                }
            }

            $unitPrice = (float) $product->price;
            $lineTotal = round(($unitPrice + $optionsTotalPerUnit) * $quantity, 2);
            $subtotal += $lineTotal;

            $resolvedItems[] = [
                'product_id' => $product->id,
                'product_name_it' => $product->name_it,
                'product_name_en' => $product->name_en,
                'unit_price' => $unitPrice,
                'quantity' => $quantity,
                'selected_options_snapshot' => $optionsSnapshot,
                'options_total' => round($optionsTotalPerUnit, 2),
                'line_total' => $lineTotal,
                'special_instructions' => $itemInput['special_instructions'] ?? null,
            ];
        }

        $subtotal = round($subtotal, 2);

        // Delivery fee from settings
        $deliveryFee = 0.0;
        if ($orderType === 'delivery') {
            $deliveryFee = (float) RestaurantSetting::getValue('delivery_fee', 3.50);
            $freeThreshold = (float) RestaurantSetting::getValue('free_delivery_threshold', 0);
            if ($freeThreshold > 0 && $subtotal >= $freeThreshold) {
                $deliveryFee = 0.0;
            }
        }

        // Coupon validation & calculation
        $coupon = null;
        $discountAmount = 0.0;
        if (!empty($couponCode)) {
            $coupon = $this->validateCoupon($couponCode, $subtotal);
            $discountAmount = $coupon->calculateDiscount($subtotal);
        }

        $total = max(0, round($subtotal + $deliveryFee - $discountAmount, 2));

        return [
            'items' => $resolvedItems,
            'subtotal' => $subtotal,
            'delivery_fee' => round($deliveryFee, 2),
            'discount_amount' => round($discountAmount, 2),
            'total' => $total,
            'coupon' => $coupon,
        ];
    }

    public function validateCoupon(string $code, float $subtotal): Coupon
    {
        $coupon = Coupon::whereRaw('UPPER(code) = ?', [strtoupper(trim($code))])->first();
        $isIt = app()->getLocale() === 'it';

        if (!$coupon || !$coupon->is_active) {
            throw ValidationException::withMessages([
                'coupon_code' => [$isIt ? 'Codice coupon non valido o non attivo.' : 'Invalid or inactive coupon code.'],
            ]);
        }

        $now = now();
        if ($coupon->starts_at && $coupon->starts_at->isAfter($now)) {
            throw ValidationException::withMessages([
                'coupon_code' => [$isIt ? 'Questo coupon non è ancora attivo.' : 'This coupon is not active yet.'],
            ]);
        }

        if ($coupon->expires_at && $coupon->expires_at->isBefore($now)) {
            throw ValidationException::withMessages([
                'coupon_code' => [$isIt ? 'Questo coupon è scaduto.' : 'This coupon has expired.'],
            ]);
        }

        if ($coupon->usage_limit !== null && $coupon->used_count >= $coupon->usage_limit) {
            throw ValidationException::withMessages([
                'coupon_code' => [$isIt ? 'Limite di utilizzo del coupon raggiunto.' : 'Coupon usage limit reached.'],
            ]);
        }

        if ($subtotal < (float) $coupon->min_order_amount) {
            $min = number_format((float) $coupon->min_order_amount, 2, ',', '.');
            throw ValidationException::withMessages([
                'coupon_code' => [
                    $isIt
                        ? "Ordine minimo richiesto per questo coupon: €{$min}."
                        : "Minimum order amount for this coupon is €{$min}."
                ],
            ]);
        }

        return $coupon;
    }
}
