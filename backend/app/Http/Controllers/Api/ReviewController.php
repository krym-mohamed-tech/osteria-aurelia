<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\RestaurantSetting;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function myReviews(Request $request): JsonResponse
    {
        $reviews = $request->user()
            ->reviews()
            ->with('product:id,name_it,name_en,slug,image')
            ->latest()
            ->get();

        return response()->json(['reviews' => $reviews]);
    }

    public function store(Request $request, Product $product): JsonResponse
    {
        $user = $request->user();
        $isIt = app()->getLocale() === 'it';

        if (Review::where('user_id', $user->id)->where('product_id', $product->id)->exists()) {
            return response()->json([
                'message' => $isIt
                    ? 'Hai già recensito questo piatto.'
                    : 'You have already reviewed this dish.',
            ], 422);
        }

        $eligibleOrder = Order::where('user_id', $user->id)
            ->where('status', Order::STATUS_COMPLETED)
            ->whereHas('items', fn ($q) => $q->where('product_id', $product->id))
            ->latest()
            ->first();

        if (!$eligibleOrder) {
            return response()->json([
                'message' => $isIt
                    ? 'Puoi recensire solo i piatti di ordini completati.'
                    : 'You can only review dishes from completed orders.',
            ], 403);
        }

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        $autoApprove = (bool) RestaurantSetting::getValue('auto_approve_reviews', false);

        $review = Review::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'order_id' => $eligibleOrder->id,
            'rating' => $validated['rating'],
            'comment' => $validated['comment'] ?? null,
            'is_approved' => $autoApprove,
        ]);

        return response()->json([
            'message' => $autoApprove
                ? ($isIt ? 'Recensione pubblicata!' : 'Review published!')
                : ($isIt ? 'Recensione inviata e in attesa di approvazione.' : 'Review submitted and awaiting moderation.'),
            'review' => $review->load('user:id,name'),
        ], 201);
    }
}
