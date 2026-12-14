<?php

namespace App\Services;

use App\Models\Reservation;
use App\Models\RestaurantSetting;

class ReservationAvailabilityService
{
    public function getSlotsForDate(string $date, int $guests = 2): array
    {
        $configuredSlots = RestaurantSetting::getValue('reservation_time_slots', [
            '12:00', '12:30', '13:00', '13:30', '14:00',
            '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00',
        ]);
        $maxCapacity = (int) RestaurantSetting::getValue('reservation_max_capacity_per_slot', 40);

        $bookedBySlot = Reservation::whereDate('reservation_date', $date)
            ->whereIn('status', ['pending', 'confirmed'])
            ->selectRaw('reservation_time, SUM(guests_count) as total_guests')
            ->groupBy('reservation_time')
            ->pluck('total_guests', 'reservation_time');

        $result = [];
        foreach ($configuredSlots as $slot) {
            $booked = (int) ($bookedBySlot[$slot] ?? 0);
            $remaining = max(0, $maxCapacity - $booked);
            $result[] = [
                'time' => $slot,
                'booked_guests' => $booked,
                'remaining_capacity' => $remaining,
                'is_available' => $remaining >= $guests,
            ];
        }

        return $result;
    }

    public function calculateDeposit(int $guestsCount): float
    {
        $depositEnabled = (bool) RestaurantSetting::getValue('reservation_deposit_enabled', true);
        if (!$depositEnabled) {
            return 0.00;
        }

        $mode = RestaurantSetting::getValue('reservation_deposit_mode', 'per_guest'); // 'fixed' or 'per_guest'
        $baseAmount = (float) RestaurantSetting::getValue('reservation_deposit_amount', 10.00);

        if ($mode === 'fixed') {
            return round($baseAmount, 2);
        }

        return round($baseAmount * max(1, $guestsCount), 2);
    }

    public function hasCapacity(string $date, string $time, int $guestsCount): bool
    {
        $configuredSlots = RestaurantSetting::getValue('reservation_time_slots', []);
        if (!in_array($time, $configuredSlots, true)) {
            return false;
        }

        $maxCapacity = (int) RestaurantSetting::getValue('reservation_max_capacity_per_slot', 40);
        $booked = (int) Reservation::whereDate('reservation_date', $date)
            ->where('reservation_time', $time)
            ->whereIn('status', ['pending', 'confirmed'])
            ->lockForUpdate()
            ->sum('guests_count');

        return ($booked + $guestsCount) <= $maxCapacity;
    }
}
