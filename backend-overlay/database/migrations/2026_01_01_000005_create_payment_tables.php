<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('amount');             // สตางค์
            $table->string('gateway', 16);
            $table->string('gateway_reference', 100)->nullable()->unique();
            $table->string('status', 16)->index();            // pending|paid|expired|failed
            $table->text('qr_image_url')->nullable();
            $table->string('idempotency_key', 64)->unique();
            $table->timestamp('expires_at');
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'created_at']);
        });

        Schema::create('payment_webhooks', function (Blueprint $table) {
            $table->id();
            $table->string('gateway', 16);
            $table->string('gateway_event_id', 100)->unique(); // กัน webhook ซ้ำ
            $table->string('event_type', 64)->nullable();
            $table->longText('payload');
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_webhooks');
        Schema::dropIfExists('payments');
    }
};
