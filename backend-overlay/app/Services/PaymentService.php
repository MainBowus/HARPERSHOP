<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\PaymentWebhook;
use App\Models\User;
use App\Exceptions\DomainException;
use App\Payments\PaymentGateway;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class PaymentService
{
    public function __construct(private PaymentGateway $gateway, private WalletService $wallet) {}

    public function createPromptPay(User $user, int $amountSatang): Payment
    {
        $min = config('harperfun.topup.min');
        $max = config('harperfun.topup.max');
        if ($amountSatang < $min || $amountSatang > $max) {
            throw new DomainException('จำนวนเงินเติมอยู่นอกช่วงที่กำหนด', 'invalid_amount');
        }

        $payment = Payment::create([
            'user_id' => $user->id,
            'amount' => $amountSatang,
            'gateway' => $this->gateway->name(),
            'status' => 'pending',
            'idempotency_key' => (string) Str::uuid(),
            'expires_at' => now()->addMinutes(config('harperfun.topup.qr_ttl_minutes')),
        ]);

        try {
            $charge = $this->gateway->createPromptPayCharge(
                $amountSatang, $payment->idempotency_key,
                ['payment_id' => $payment->id, 'user_id' => $user->id], $payment->expires_at
            );
        } catch (\Throwable $e) {
            $payment->update(['status' => 'failed']);
            Log::error('create charge failed', ['payment' => $payment->id, 'error' => $e->getMessage()]);
            throw new DomainException('สร้าง QR ไม่สำเร็จ กรุณาลองใหม่', 'gateway_error');
        }

        $payment->update(['gateway_reference' => $charge->id, 'qr_image_url' => $charge->qrImageUrl]);

        return $payment;
    }

    /**
     * ประมวลผล Webhook: ตรวจลายเซ็น (ที่ controller) -> บันทึก event (unique) -> ถาม Gateway ซ้ำ -> เติมเงิน
     * @return string processed|duplicate|ignored
     */
    public function handleWebhook(string $rawBody, array $headers): string
    {
        if (! $this->gateway->verifyWebhookSignature($rawBody, $headers)) {
            throw new DomainException('invalid signature', 'invalid_signature');
        }
        $event = $this->gateway->parseWebhook($rawBody);
        if (! $event) {
            return 'ignored';
        }

        try {
            $log = PaymentWebhook::create([
                'gateway' => $this->gateway->name(),
                'gateway_event_id' => $event->id,
                'event_type' => $event->type,
                'payload' => $rawBody,
            ]);
        } catch (UniqueConstraintViolationException) {
            return 'duplicate';
        }

        if ($event->chargeId) {
            $this->settle($event->chargeId);
        }
        $log->update(['processed_at' => now()]);

        return 'processed';
    }

    public function settle(string $chargeId): ?Payment
    {
        $charge = $this->gateway->retrieveCharge($chargeId); // ไม่เชื่อ payload ของ webhook

        return DB::transaction(function () use ($charge) {
            $payment = Payment::where('gateway_reference', $charge->id)->lockForUpdate()->first();
            if (! $payment || $payment->status === 'paid') {
                return $payment;
            }

            if ($charge->status === 'successful') {
                if ($charge->amount !== $payment->amount) {
                    $payment->update(['status' => 'failed']);
                    Log::critical('payment amount mismatch', ['payment' => $payment->id, 'gateway_amount' => $charge->amount]);

                    return $payment;
                }
                $payment->update(['status' => 'paid', 'paid_at' => now()]);
                $this->wallet->credit(
                    $payment->user_id, $payment->amount, 'deposit', "payment:{$payment->id}",
                    "payment:{$payment->id}", 'เติมเงินผ่าน PromptPay'
                );
            } elseif (in_array($charge->status, ['failed', 'expired'], true)) {
                $payment->update(['status' => $charge->status]);
            }

            return $payment;
        });
    }
}
