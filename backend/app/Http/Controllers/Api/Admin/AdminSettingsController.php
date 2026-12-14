<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\RestaurantSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminSettingsController extends Controller
{
    public function index(): JsonResponse
    {
        $rows = RestaurantSetting::all();
        $settings = [];
        foreach ($rows as $row) {
            $settings[$row->key] = RestaurantSetting::getValue($row->key);
        }

        return response()->json(['settings' => $settings]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'settings' => ['required', 'array'],
        ]);

        $typeMap = [
            'opening_hours' => ['group' => 'hours', 'type' => 'json'],
            'reservation_time_slots' => ['group' => 'reservations', 'type' => 'json'],
            'testimonials' => ['group' => 'content', 'type' => 'json'],
            'special_offers' => ['group' => 'content', 'type' => 'json'],
            'delivery_fee' => ['group' => 'orders', 'type' => 'float'],
            'free_delivery_threshold' => ['group' => 'orders', 'type' => 'float'],
            'auto_confirm_cash_orders' => ['group' => 'orders', 'type' => 'boolean'],
            'auto_approve_reviews' => ['group' => 'reviews', 'type' => 'boolean'],
            'reservation_deposit_enabled' => ['group' => 'reservations', 'type' => 'boolean'],
            'reservation_deposit_amount' => ['group' => 'reservations', 'type' => 'float'],
            'reservation_max_capacity_per_slot' => ['group' => 'reservations', 'type' => 'integer'],
        ];

        foreach ($validated['settings'] as $key => $value) {
            $meta = $typeMap[$key] ?? ['group' => 'general', 'type' => is_array($value) ? 'json' : 'string'];
            RestaurantSetting::setValue($key, $value, $meta['group'], $meta['type']);
        }

        return $this->index();
    }
}
