<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Notifications\OrderStatusChangedNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminOrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['user:id,name,email,phone', 'items'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('order_type')) {
            $query->where('order_type', $request->string('order_type'));
        }

        if ($request->filled('search')) {
            $s = trim($request->string('search'));
            $query->where(function ($q) use ($s) {
                $q->where('order_number', 'like', "%{$s}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$s}%")->orWhere('email', 'like', "%{$s}%"));
            });
        }

        return response()->json($query->paginate(20));
    }

    public function show(Order $order): JsonResponse
    {
        return response()->json([
            'order' => $order->load(['user:id,name,email,phone', 'items', 'statusHistories.changedByUser:id,name', 'paymentTransactions']),
        ]);
    }

    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,confirmed,preparing,ready,out_for_delivery,completed,cancelled'],
            'payment_status' => ['nullable', 'in:pending,paid,failed,refunded'],
            'note' => ['nullable', 'string', 'max:255'],
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($order, $validated, $request) {
            $oldStatus = $order->status;
            $newStatus = $validated['status'];

            $updates = [
                'status' => $newStatus,
                'admin_notes' => $validated['admin_notes'] ?? $order->admin_notes,
            ];

            if (!empty($validated['payment_status'])) {
                $updates['payment_status'] = $validated['payment_status'];
            }

            if ($newStatus === Order::STATUS_CONFIRMED && !$order->confirmed_at) {
                $updates['confirmed_at'] = now();
            }
            if ($newStatus === Order::STATUS_CANCELLED && !$order->cancelled_at) {
                $updates['cancelled_at'] = now();
                $updates['cancellation_reason'] = $validated['note'] ?? 'Cancelled by staff';
            }

            $order->update($updates);

            if ($oldStatus !== $newStatus || !empty($validated['note'])) {
                OrderStatusHistory::create([
                    'order_id' => $order->id,
                    'from_status' => $oldStatus,
                    'to_status' => $newStatus,
                    'changed_by' => $request->user()->id,
                    'note' => $validated['note'] ?? 'Updated by restaurant staff',
                    'created_at' => now(),
                ]);
            }

            if ($oldStatus !== $newStatus) {
                $order->user?->notify(new OrderStatusChangedNotification($order, $oldStatus, $newStatus));
            }
        });

        return response()->json([
            'order' => $order->fresh(['user:id,name,email', 'items', 'statusHistories.changedByUser:id,name', 'paymentTransactions']),
        ]);
    }
}
