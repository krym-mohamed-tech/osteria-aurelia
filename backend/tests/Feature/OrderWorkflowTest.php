<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_guest_cannot_place_order(): void
    {
        $product = Product::first();

        $response = $this->postJson('/api/orders', [
            'order_type' => 'pickup',
            'payment_method' => 'cash_on_pickup',
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ]);

        $response->assertStatus(401);
    }

    public function test_backend_calculates_totals_and_ignores_client_prices(): void
    {
        $customer = User::where('email', 'marco.rossi@example.it')->first();
        $product = Product::where('slug', 'burrata-pugliese-tartufo')->first();

        $response = $this->actingAs($customer, 'sanctum')->postJson('/api/orders', [
            'order_type' => 'pickup',
            'payment_method' => 'cash_on_pickup',
            'coupon_code' => 'BENVENUTO10',
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2, 'unit_price' => 0.01],
            ],
        ]);

        $response->assertStatus(201);
        $order = Order::where('order_number', $response->json('order.order_number'))->first();
        $this->assertEquals(32.00, (float) $order->subtotal);
        $this->assertEquals(3.20, (float) $order->discount_amount);
        $this->assertEquals(28.80, (float) $order->total);
    }

    public function test_customer_cannot_cancel_order_once_preparing(): void
    {
        $customer = User::where('email', 'marco.rossi@example.it')->first();
        $preparingOrder = Order::where('user_id', $customer->id)->where('status', 'preparing')->first();

        $response = $this->actingAs($customer, 'sanctum')
            ->postJson("/api/orders/{$preparingOrder->order_number}/cancel");

        $response->assertStatus(422);
    }
}
