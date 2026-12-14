<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->string('reservation_code', 32)->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone', 30);
            $table->date('reservation_date')->index();
            $table->string('reservation_time', 10);
            $table->unsignedSmallInteger('guests_count');
            $table->enum('status', ['pending', 'confirmed', 'rejected', 'cancelled', 'completed', 'no_show'])
                ->default('pending')
                ->index();
            $table->decimal('deposit_amount', 10, 2)->default(0.00);
            $table->enum('deposit_status', ['not_required', 'pending', 'paid', 'refunded', 'failed'])
                ->default('pending');
            $table->text('special_requests')->nullable();
            $table->text('admin_notes')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();

            $table->index(['reservation_date', 'reservation_time', 'status'], 'res_date_time_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};
