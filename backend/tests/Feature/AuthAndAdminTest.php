<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAndAdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_customer_cannot_access_admin_dashboard(): void
    {
        $customer = User::where('email', 'marco.rossi@example.it')->first();

        $this->actingAs($customer, 'sanctum')
            ->getJson('/api/admin/dashboard')
            ->assertStatus(403);
    }

    public function test_admin_can_access_dashboard_with_real_kpis(): void
    {
        $admin = User::where('email', 'admin@osteria-aurelia.it')->first();

        $response = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/dashboard');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'kpis' => [
                    'total_sales',
                    'total_orders',
                    'pending_orders',
                    'completed_orders',
                    'total_customers',
                    'total_reservations',
                ],
                'revenue_chart',
                'recent_orders',
            ]);
    }
}
