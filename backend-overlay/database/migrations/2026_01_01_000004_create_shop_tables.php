<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->text('description')->nullable();
            $table->string('image_url')->nullable();
            $table->unsignedBigInteger('price');          // สตางค์
            $table->string('category', 32)->index();      // rank|coin|mmoitems|cosmetic
            $table->unsignedInteger('stock')->nullable(); // null = ไม่จำกัด
            $table->string('delivery_type', 32);          // luckperms_rank|coin|mmoitems
            $table->json('delivery_config');
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->unsignedSmallInteger('quantity')->default(1);
            $table->unsignedBigInteger('unit_price');     // snapshot ราคา ณ ตอนซื้อ
            $table->unsignedBigInteger('total_price');
            $table->string('status', 24)->index();        // delivering|completed|delivery_failed|refunded
            $table->timestamps();
            $table->index(['user_id', 'created_at']);
        });

        Schema::create('deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->unique()->constrained()->cascadeOnDelete();
            $table->char('minecraft_uuid', 36)->index();
            $table->string('delivery_type', 32);
            $table->json('delivery_config');
            $table->string('status', 16)->index();        // pending|processing|delivered|failed
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->text('last_error')->nullable();
            $table->timestamp('next_retry_at')->nullable();
            $table->timestamp('locked_until')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->string('idempotency_key', 100)->unique();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deliveries');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('products');
    }
};
