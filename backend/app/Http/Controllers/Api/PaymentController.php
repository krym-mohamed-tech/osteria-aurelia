<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\StripePaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function verify(Request $request, StripePaymentService $stripeService): JsonResponse
    {
        $validated = $request->validate([
            'payment_intent_id' => ['required', 'string'],
        ]);

        $transaction = $stripeService->verifyAndFinalizePaymentIntent($validated['payment_intent_id']);

        return response()->json([
            'transaction' => $transaction->load('payable'),
        ]);
    }
}
