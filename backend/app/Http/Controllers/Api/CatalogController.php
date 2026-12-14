<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\RestaurantSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class CatalogController extends Controller
{
    public function publicSettings(): JsonResponse
    {
        $keys = [
            'restaurant_name', 'restaurant_tagline_it', 'restaurant_tagline_en',
            'restaurant_phone', 'restaurant_email', 'restaurant_address',
            'opening_hours', 'delivery_fee', 'free_delivery_threshold',
            'reservation_deposit_enabled', 'reservation_deposit_mode',
            'reservation_deposit_amount', 'reservation_refund_policy_it',
            'reservation_refund_policy_en', 'reservation_time_slots',
            'testimonials', 'special_offers', 'currency', 'stripe_publishable_key',
        ];

        $settings = [];
        foreach ($keys as $key) {
            $settings[$key] = RestaurantSetting::getValue($key);
        }
        $settings['currency'] = $settings['currency'] ?? 'EUR';
        $settings['stripe_publishable_key'] = config('services.stripe.key');

        return response()->json(['settings' => $settings]);
    }

    public function categories(): JsonResponse
    {
        $categories = Category::where('is_active', true)
            ->orderBy('sort_order')
            ->withCount(['products' => fn ($q) => $q->where('is_available', true)])
            ->get();

        return response()->json(['categories' => $categories]);
    }

    public function products(Request $request): JsonResponse
    {
        $query = Product::with(['category', 'options.values'])
            ->withCount('approvedReviews')
            ->withAvg('approvedReviews', 'rating');

        if ($request->filled('search')) {
            $search = trim($request->string('search'));
            $query->where(function ($q) use ($search) {
                $q->where('name_it', 'like', "%{$search}%")
                    ->orWhere('name_en', 'like', "%{$search}%")
                    ->orWhere('description_it', 'like', "%{$search}%")
                    ->orWhere('description_en', 'like', "%{$search}%")
                    ->orWhere('ingredients_it', 'like', "%{$search}%")
                    ->orWhere('ingredients_en', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category')) {
            $cat = $request->string('category');
            $query->whereHas('category', fn ($q) => $q->where('slug', $cat)->orWhere('id', $cat));
        }

        if ($request->filled('min_price')) {
            $query->where('price', '>=', (float) $request->input('min_price'));
        }

        if ($request->filled('max_price')) {
            $query->where('price', '<=', (float) $request->input('max_price'));
        }

        if ($request->boolean('available_only')) {
            $query->where('is_available', true);
        }

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        if ($request->boolean('bestseller')) {
            $query->where('is_bestseller', true);
        }

        $sort = $request->input('sort', 'sort_order');
        match ($sort) {
            'price_asc' => $query->orderBy('price', 'asc'),
            'price_desc' => $query->orderBy('price', 'desc'),
            'newest' => $query->latest(),
            default => $query->orderBy('sort_order')->orderBy('id'),
        };

        $perPage = min(50, max(1, (int) $request->input('per_page', 24)));
        return response()->json($query->paginate($perPage));
    }

    public function showProduct(Request $request, string $slug): JsonResponse
    {
        $product = Product::with([
            'category',
            'options.values' => fn ($q) => $q->where('is_available', true)->orderBy('sort_order'),
            'approvedReviews.user:id,name',
        ])
            ->withCount('approvedReviews')
            ->withAvg('approvedReviews', 'rating')
            ->where('slug', $slug)
            ->firstOrFail();

        $canReview = false;
        $hasReviewed = false;
        if ($user = $request->user('sanctum')) {
            $hasReviewed = $product->reviews()->where('user_id', $user->id)->exists();
            if (!$hasReviewed) {
                $canReview = Order::where('user_id', $user->id)
                    ->where('status', Order::STATUS_COMPLETED)
                    ->whereHas('items', fn ($q) => $q->where('product_id', $product->id))
                    ->exists();
            }
        }

        return response()->json([
            'product' => $product,
            'can_review' => $canReview,
            'has_reviewed' => $hasReviewed,
        ]);
    }

    public function contact(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150'],
            'subject' => ['required', 'string', 'max:180'],
            'message' => ['required', 'string', 'max:2500'],
        ]);

        $adminEmail = RestaurantSetting::getValue('restaurant_email', config('mail.from.address'));
        Mail::raw(
            "From: {$validated['name']} ({$validated['email']})\nSubject: {$validated['subject']}\n\n{$validated['message']}",
            function ($mail) use ($adminEmail, $validated) {
                $mail->to($adminEmail)
                    ->replyTo($validated['email'], $validated['name'])
                    ->subject('[Osteria Aurelia Contact] '.$validated['subject']);
            }
        );

        return response()->json([
            'message' => app()->getLocale() === 'it'
                ? 'Messaggio inviato con successo. Ti risponderemo al più presto.'
                : 'Message sent successfully. We will get back to you shortly.',
        ]);
    }
}
