<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Notifications\ReservationStatusNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;

class AdminReservationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Reservation::with('user:id,name,email')->orderByDesc('reservation_date')->orderBy('reservation_time');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('date')) {
            $query->whereDate('reservation_date', $request->string('date'));
        }

        if ($request->filled('search')) {
            $s = trim($request->string('search'));
            $query->where(function ($q) use ($s) {
                $q->where('reservation_code', 'like', "%{$s}%")
                    ->orWhere('customer_name', 'like', "%{$s}%")
                    ->orWhere('customer_email', 'like', "%{$s}%");
            });
        }

        return response()->json($query->paginate(20));
    }

    public function updateStatus(Request $request, Reservation $reservation): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,confirmed,rejected,cancelled,completed,no_show'],
            'deposit_status' => ['nullable', 'in:not_required,pending,paid,refunded,failed'],
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $oldStatus = $reservation->status;
        $updates = [
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $reservation->admin_notes,
        ];

        if (!empty($validated['deposit_status'])) {
            $updates['deposit_status'] = $validated['deposit_status'];
        }
        if ($validated['status'] === 'confirmed' && !$reservation->confirmed_at) {
            $updates['confirmed_at'] = now();
        }
        if (in_array($validated['status'], ['cancelled', 'rejected'], true) && !$reservation->cancelled_at) {
            $updates['cancelled_at'] = now();
        }

        $reservation->update($updates);

        if ($oldStatus !== $validated['status']) {
            if ($reservation->user) {
                $reservation->user->notify(new ReservationStatusNotification($reservation));
            } else {
                Notification::route('mail', $reservation->customer_email)
                    ->notify(new ReservationStatusNotification($reservation));
            }
        }

        return response()->json(['reservation' => $reservation->fresh()]);
    }
}
