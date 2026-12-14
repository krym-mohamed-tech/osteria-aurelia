<?php

namespace Tests\Feature;

use App\Models\RestaurantSetting;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class ReservationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_reservation_prevents_overbooking_beyond_slot_capacity(): void
    {
        RestaurantSetting::setValue('reservation_max_capacity_per_slot', 6, 'reservations', 'integer');
        RestaurantSetting::setValue('reservation_deposit_enabled', false, 'reservations', 'boolean');

        $date = Carbon::now()->addDays(3)->format('Y-m-d');

        $first = $this->postJson('/api/reservations', [
            'customer_name' => 'Elena Bianchi',
            'customer_email' => 'elena@example.it',
            'customer_phone' => '+39 333 111 2222',
            'reservation_date' => $date,
            'reservation_time' => '20:00',
            'guests_count' => 4,
        ]);
        $first->assertStatus(201);

        $second = $this->postJson('/api/reservations', [
            'customer_name' => 'Luca Verdi',
            'customer_email' => 'luca@example.it',
            'customer_phone' => '+39 333 444 5555',
            'reservation_date' => $date,
            'reservation_time' => '20:00',
            'guests_count' => 4,
        ]);
        $second->assertStatus(422);
    }
}
