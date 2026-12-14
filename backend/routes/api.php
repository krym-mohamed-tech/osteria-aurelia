<?php

use App\Http\Controllers\Api\AddressController;
use App\Http\Controllers\Api\Admin\AdminCategoryController;
use App\Http\Controllers\Api\Admin\AdminCouponController;
use App\Http\Controllers\Api\Admin\AdminCustomerController;
use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminOrderController;
use App\Http\Controllers\Api\Admin\AdminPaymentController;
use App\Http\Controllers\Api\Admin\AdminProductController;
use App\Http\Controllers\Api\Admin\AdminReservationController;
use App\Http\Controllers\Api\Admin\AdminReviewController;
use App\Http\Controllers\Api\Admin\AdminSettingsController;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\CouponController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\StripeWebhookController;
use Illuminate\Support\Facades\Route;

// Stripe Webhook (no auth, verified via Stripe-Signature header)
Route::post('/webhooks/stripe', [StripeWebhookController::class, 'handle']);

// Public Storefront Routes
Route::middleware('throttle:api')->group(function () {
    Route::get('/settings/public', [CatalogController::class, 'publicSettings']);
    Route::get('/categories', [CatalogController::class, 'categories']);
    Route::get('/products', [CatalogController::class, 'products']);
    Route::get('/products/{slug}', [CatalogController::class, 'showProduct']);
    Route::post('/contact', [CatalogController::class, 'contact']);

    Route::get('/reservations/availability', [ReservationController::class, 'availability']);
    Route::post('/reservations', [ReservationController::class, 'store']);
    Route::post('/coupons/validate', [CouponController::class, 'validateCode']);
});

// Authentication Routes
Route::prefix('auth')->middleware('throttle:auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    Route::get('/email/verify/{id}/{hash}', [AuthController::class, 'verifyEmail'])
        ->middleware('signed')
        ->name('verification.verify');
});

// Authenticated User Routes
Route::middleware(['auth:sanctum', 'throttle:api'])->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::post('/auth/email/verification-notification', [AuthController::class, 'resendVerification']);

    // Payment Verification
    Route::post('/payments/verify', [PaymentController::class, 'verify']);

    // Customer Addresses
    Route::get('/addresses', [AddressController::class, 'index']);
    Route::post('/addresses', [AddressController::class, 'store']);
    Route::put('/addresses/{address}', [AddressController::class, 'update']);
    Route::delete('/addresses/{address}', [AddressController::class, 'destroy']);
    Route::post('/addresses/{address}/default', [AddressController::class, 'setDefault']);

    // Customer Orders (Guest checkout prohibited)
    Route::post('/orders/preview', [OrderController::class, 'preview']);
    Route::post('/orders', [OrderController::class, 'store'])->middleware('throttle:checkout');
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{orderNumber}', [OrderController::class, 'show']);
    Route::get('/orders/{orderNumber}/track', [OrderController::class, 'track']);
    Route::post('/orders/{orderNumber}/cancel', [OrderController::class, 'cancel']);

    // Customer Reservations
    Route::get('/reservations', [ReservationController::class, 'index']);
    Route::get('/reservations/{code}', [ReservationController::class, 'show']);
    Route::post('/reservations/{code}/cancel', [ReservationController::class, 'cancel']);

    // Customer Product Reviews
    Route::get('/reviews/my', [ReviewController::class, 'myReviews']);
    Route::post('/products/{product}/reviews', [ReviewController::class, 'store']);
});

// Admin & Staff Dashboard Routes
Route::prefix('admin')
    ->middleware(['auth:sanctum', 'role:admin|staff', 'throttle:api'])
    ->group(function () {
        Route::get('/dashboard', [AdminDashboardController::class, 'index']);

        Route::middleware('permission:manage_categories')->group(function () {
            Route::get('/categories', [AdminCategoryController::class, 'index']);
            Route::post('/categories', [AdminCategoryController::class, 'store']);
            Route::put('/categories/{category}', [AdminCategoryController::class, 'update']);
            Route::post('/categories/{category}', [AdminCategoryController::class, 'update']);
            Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy']);
        });

        Route::middleware('permission:manage_products')->group(function () {
            Route::get('/products', [AdminProductController::class, 'index']);
            Route::post('/products', [AdminProductController::class, 'store']);
            Route::put('/products/{product}', [AdminProductController::class, 'update']);
            Route::post('/products/{product}', [AdminProductController::class, 'update']);
            Route::delete('/products/{product}', [AdminProductController::class, 'destroy']);
        });

        Route::middleware('permission:manage_orders')->group(function () {
            Route::get('/orders', [AdminOrderController::class, 'index']);
            Route::get('/orders/{order}', [AdminOrderController::class, 'show']);
            Route::post('/orders/{order}/status', [AdminOrderController::class, 'updateStatus']);
        });

        Route::middleware('permission:manage_reservations')->group(function () {
            Route::get('/reservations', [AdminReservationController::class, 'index']);
            Route::post('/reservations/{reservation}/status', [AdminReservationController::class, 'updateStatus']);
        });

        Route::middleware('permission:manage_coupons')->group(function () {
            Route::get('/coupons', [AdminCouponController::class, 'index']);
            Route::post('/coupons', [AdminCouponController::class, 'store']);
            Route::put('/coupons/{coupon}', [AdminCouponController::class, 'update']);
            Route::delete('/coupons/{coupon}', [AdminCouponController::class, 'destroy']);
        });

        Route::middleware('permission:manage_reviews')->group(function () {
            Route::get('/reviews', [AdminReviewController::class, 'index']);
            Route::put('/reviews/{review}', [AdminReviewController::class, 'update']);
            Route::delete('/reviews/{review}', [AdminReviewController::class, 'destroy']);
        });

        Route::middleware('permission:manage_customers')->group(function () {
            Route::get('/customers', [AdminCustomerController::class, 'index']);
            Route::post('/customers/{user}/toggle-active', [AdminCustomerController::class, 'toggleActive']);
        });

        Route::middleware('permission:view_payments')->group(function () {
            Route::get('/payments', [AdminPaymentController::class, 'index']);
        });

        Route::middleware('permission:manage_settings')->group(function () {
            Route::get('/settings', [AdminSettingsController::class, 'index']);
            Route::put('/settings', [AdminSettingsController::class, 'update']);
        });
    });
