<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $totalSales = (float) Order::where('status', '!=', Order::STATUS_CANCELLED)
            ->where(function ($q) {
                $q->where('payment_status', 'paid')
                    ->orWhere('status', Order::STATUS_COMPLETED);
            })
            ->sum('total');

        $totalOrders = Order::count();
        $pendingOrders = Order::whereIn('status', [Order::STATUS_PENDING, Order::STATUS_CONFIRMED, Order::STATUS_PREPARING])->count();
        $completedOrders = Order::where('status', Order::STATUS_COMPLETED)->count();
        $totalCustomers = User::role('customer')->count();
        $totalReservations = Reservation::count();

        $startDate = Carbon::now()->subDays(29)->startOfDay();
        $dailyStats = Order::where('created_at', '>=', $startDate)
            ->where('status', '!=', Order::STATUS_CANCELLED)
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as orders_count'),
                DB::raw('SUM(total) as revenue')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->keyBy('date');

        $revenueChart = [];
        for ($i = 29; $i >= 0; $i--) {
            $d = Carbon::now()->subDays($i)->format('Y-m-d');
            $row = $dailyStats->get($d);
            $revenueChart[] = [
                'date' => $d,
                'label' => Carbon::parse($d)->format('d/m'),
                'orders' => $row ? (int) $row->orders_count : 0,
                'revenue' => $row ? round((float) $row->revenue, 2) : 0.0,
            ];
        }

        $recentOrders = Order::with(['user:id,name,email', 'items'])
            ->latest()
            ->limit(10)
            ->get();

        return response()->json([
            'kpis' => [
                'total_sales' => round($totalSales, 2),
                'total_orders' => $totalOrders,
                'pending_orders' => $pendingOrders,
                'completed_orders' => $completedOrders,
                'total_customers' => $totalCustomers,
                'total_reservations' => $totalReservations,
            ],
            'revenue_chart' => $revenueChart,
            'recent_orders' => $recentOrders,
        ]);
    }
}
