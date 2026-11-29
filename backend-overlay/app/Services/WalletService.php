<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Wallet;
use App\Models\WalletTransaction;
use Illuminate\Support\Facades\DB;

class WalletService
{
    public const TYPES = ['deposit', 'purchase', 'refund', 'admin_adjustment'];

    /** เพิ่มเงิน (amount เป็นสตางค์ > 0) */
    public function credit(int $userId, int $amount, string $type, string $idempotencyKey, ?string $reference = null, ?string $description = null): WalletTransaction
    {
        return $this->apply($userId, abs($amount), $type, $idempotencyKey, $reference, $description);
    }

    /** หักเงิน (amount เป็นสตางค์ > 0) ถ้าไม่พอจะ throw */
    public function debit(int $userId, int $amount, string $type, string $idempotencyKey, ?string $reference = null, ?string $description = null): WalletTransaction
    {
        return $this->apply($userId, -abs($amount), $type, $idempotencyKey, $reference, $description);
    }

    private function apply(int $userId, int $delta, string $type, string $key, ?string $reference, ?string $description): WalletTransaction
    {
        if ($delta === 0) {
            throw new DomainException('จำนวนเงินต้องมากกว่า 0', 'invalid_amount');
        }
        if (! in_array($type, self::TYPES, true)) {
            throw new DomainException('ประเภทธุรกรรมไม่ถูกต้อง', 'invalid_type');
        }

        return DB::transaction(function () use ($userId, $delta, $type, $key, $reference, $description) {
            Wallet::firstOrCreate(['user_id' => $userId]);
            // ล็อกแถว wallet ก่อน แล้วค่อยเช็ก idempotency เพื่อกัน race condition
            $wallet = Wallet::where('user_id', $userId)->lockForUpdate()->firstOrFail();

            $existing = WalletTransaction::where('idempotency_key', $key)->first();
            if ($existing) {
                return $existing; // เคยทำแล้ว คืนผลเดิม ไม่ทำซ้ำ
            }

            $newBalance = $wallet->balance + $delta;
            if ($newBalance < 0) {
                throw new DomainException('ยอดเงินใน Wallet ไม่เพียงพอ', 'insufficient_funds');
            }

            $wallet->balance = $newBalance;
            $wallet->save();

            return WalletTransaction::create([
                'user_id' => $userId,
                'type' => $type,
                'amount' => $delta,
                'balance_after' => $newBalance,
                'reference' => $reference,
                'idempotency_key' => $key,
                'description' => $description,
            ]);
        });
    }
}
