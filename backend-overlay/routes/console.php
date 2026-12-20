<?php

use App\Models\Payment;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\Facades\Log;

Artisan::command('hf:make-admin {email}', function (string $email) {
    $n = \App\Models\User::where('email', $email)->update(['role' => 'admin']);
    $this->info($n ? "ตั้ง {$email} เป็น admin แล้ว" : 'ไม่พบผู้ใช้');
})->purpose('ตั้งผู้ใช้เป็น admin');

Artisan::command('hf:create-server-key {name}', function (string $name) {
    $secret = \Illuminate\Support\Str::random(64);
    $cred = \App\Models\ServerCredential::create([
        'name' => $name, 'key_id' => 'hf_'.strtolower(\Illuminate\Support\Str::random(24)), 'secret' => $secret,
    ]);
    $this->info("key_id: {$cred->key_id}");
    $this->info("secret: {$secret}");
    $this->warn('เก็บ secret ไว้ใน config.yml ของ Plugin ตอนนี้ จะแสดงอีกไม่ได้');
})->purpose('สร้าง Server Credential สำหรับ HarperFunConnect');

// QR ที่หมดอายุแล้วแต่ยังไม่ได้ชำระ -> expired (การเติมเงินยังตัดสินจาก Gateway เท่านั้น)
Schedule::call(fn () => Payment::where('status', 'pending')->where('expires_at', '<', now()->subMinutes(5))->update(['status' => 'expired']))
    ->everyFiveMinutes()->name('payments:expire');

Schedule::call(function () {
    $payments = Payment::where('status', 'pending')
        ->whereNotNull('gateway_reference')
        ->where('expires_at', '>', now())
        ->latest('id')
        ->limit(50)
        ->get();

    foreach ($payments as $payment) {
        try {
            app(\App\Services\PaymentService::class)->settle($payment->gateway_reference);
        } catch (\Throwable $e) {
            Log::warning('payment reconcile failed', [
                'payment' => $payment->id,
                'gateway_reference' => $payment->gateway_reference,
                'error' => $e->getMessage(),
            ]);
        }
    }
})->everyMinute()->name('payments:reconcile');
