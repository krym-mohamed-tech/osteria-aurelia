<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminReviewController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Review::with(['user:id,name,email', 'product:id,name_it,name_en,slug'])->latest();

        if ($request->filled('status')) {
            if ($request->string('status') === 'approved') {
                $query->where('is_approved', true);
            } elseif ($request->string('status') === 'pending') {
                $query->where('is_approved', false);
            }
        }

        return response()->json($query->paginate(20));
    }

    public function update(Request $request, Review $review): JsonResponse
    {
        $validated = $request->validate([
            'is_approved' => ['required', 'boolean'],
            'admin_reply' => ['nullable', 'string', 'max:1000'],
        ]);

        $review->update($validated);

        return response()->json(['review' => $review->fresh(['user:id,name,email', 'product:id,name_it,name_en'])]);
    }

    public function destroy(Review $review): JsonResponse
    {
        $review->delete();
        return response()->json(['message' => 'Review deleted.']);
    }
}
