<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Notifications\ReservationCreatedNotification;
use App\Notifications\ReservationStatusNotification;
use App\Services\ReservationAvailabilityService;
use App\Services\StripePaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ReservationController extends Controller
{
    public function availability(Request $request, ReservationAvailabilityService $service): JsonResponse
    {
        $validated = $request->validate([
            'date' => ['required', 'date', 'after_or_equal:today'],
            'guests' => ['nullable', 'integer', 'min:1', 'max:20'],
        ]);

        $guests = (int) ($validated['guests'] ?? 2);
        $slots = $service->getSlotsForDate($validated['date'], $guests);
        $deposit = $service->calculateDeposit($guests);

        return response()->json([
            'date' => $validated['date'],
            'guests' => $guests,
            'deposit_amount' => $deposit,
            'slots' => $slots,
        ]);
    }

    public function store(
        Request $request,
        ReservationAvailabilityService $service,
        StripePaymentService $stripeService
    ): JsonResponse {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_email' => ['required', 'email', 'max:150'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'reservation_date' => ['required', 'date', 'after_or_equal:today'],
            'reservation_time' => ['required', 'string', 'max:10'],
            'guests_count' => ['required', 'integer', 'min:1', 'max:20'],
            'special_requests' => ['nullable', 'string', 'max:500'],
            'payment_method' => ['nullable', 'in:stripe_card,apple_pay,google_pay'],
        ]);

        $user = $request->user('sanctum');
        $isIt = app()->getLocale() === 'it';

        $result = DB::transaction(function () use ($validated, $user, $service, $stripeService, $isIt) {
            if (!$service->hasCapacity($validated['reservation_date'], $validated['reservation_time'], (int) $validated['guests_count'])) {
                throw ValidationException::withMessages([
                    'reservation_time' => [
                        $isIt
                            ? 'Spiacenti, questo orario non ha più disponibilità per il numero di ospiti selezionato.'
                            : 'Sorry, this time slot no longer has enough capacity for the selected guest count.',
                    ],
                ]);
            }

            $deposit = $service->calculateDeposit((int) $validated['guests_count']);
            $depositRequired = $deposit > 0;

            $reservation = Reservation::create([
                'reservation_code' => 'RES-'.strtoupper(Str::random(7)),
                'user_id' => $user?->id,
                'customer_name' => $validated['customer_name'],
                'customer_email' => $validated['customer_email'],
                'customer_phone' => $validated['customer_phone'],
                'reservation_date' => $validated['reservation_date'],
                'reservation_time' => $validated['reservation_time'],
                'guests_count' => (int) $validated['guests_count'],
                'status' => $depositRequired ? 'pending' : 'confirmed',
                'deposit_amount' => $deposit,
                'deposit_status' => $depositRequired ? 'pending' : 'not_required',
                'special_requests' => $validated['special_requests'] ?? null,
                'confirmed_at' => $depositRequired ? null : now(),
            ]);

            $paymentData = null;
            if ($depositRequired) {
                $paymentData = $stripeService->createPaymentIntent(
                    $reservation,
                    $deposit,
                    $validated['payment_method'] ?? 'stripe_card',
                    $user?->id
                );
            }

            return [
                'reservation' => $reservation,
                'payment' => $paymentData,
            ];
        });

        $locale = app()->getLocale();
        if ($user) {
            $user->notify(new ReservationCreatedNotification($result['reservation'], $locale));
        } else {
            Notification::route('mail', $result['reservation']->customer_email)
                ->notify(new ReservationCreatedNotification($result['reservation'], $locale));
        }

        return response()->json([
            'reservation' => $result['reservation'],
            'client_secret' => $result['payment']['client_secret'] ?? null,
            'payment_intent_id' => $result['payment']['payment_intent_id'] ?? null,
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $reservations = $request->user()
            ->reservations()
            ->latest()
            ->paginate(15);

        return response()->json($reservations);
    }

    public function show(Request $request, string $code): JsonResponse
    {
        $reservation = $request->user()
            ->reservations()
            ->with('paymentTransactions')
            ->where('reservation_code', $code)
            ->firstOrFail();

        return response()->json(['reservation' => $reservation]);
    }

    public function cancel(Request $request, string $code): JsonResponse
    {
        $reservation = $request->user()
            ->reservations()
            ->where('reservation_code', $code)
            ->firstOrFail();

        if (!in_array($reservation->status, ['pending', 'confirmed'], true)) {
            return response()->json([
                'message' => app()->getLocale() === 'it'
                    ? 'Questa prenotazione non può essere annullata.'
                    : 'This reservation cannot be cancelled.',
            ], 422);
        }

        $reservation->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);

        $request->user()->notify(new ReservationStatusNotification($reservation, app()->getLocale()));

        return response()->json([
            'message' => app()->getLocale() === 'it' ? 'Prenotazione annullata.' : 'Reservation cancelled.',
            'reservation' => $reservation->fresh(),
        ]);
    }
}
