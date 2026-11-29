<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('minecraft_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete(); // 1 เว็บ = 1 Minecraft
            $table->char('uuid', 36)->unique();                                       // UUID ต้องไม่ซ้ำ
            $table->string('username', 16);                                           // อัปเดตได้เมื่อเปลี่ยนชื่อ
            $table->timestamp('linked_at');
            $table->timestamps();
        });

        Schema::create('link_tokens', function (Blueprint $table) {
            $table->id();
            $table->char('uuid', 36)->index();
            $table->string('username', 16);
            $table->char('token_hash', 64)->unique(); // sha256 ของ token ไม่เก็บ token จริง
            $table->timestamp('expires_at')->index();
            $table->timestamp('used_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('link_tokens');
        Schema::dropIfExists('minecraft_accounts');
    }
};
