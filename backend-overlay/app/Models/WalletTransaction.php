<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use LogicException;

/** Ledger แบบ append-only: แก้หรือลบแถวเดิมไม่ได้ ถ้าผิดพลาดให้เพิ่มรายการชดเชยแทน */
class WalletTransaction extends Model
{
    public const UPDATED_AT = null;

    protected $guarded = [];
    protected $casts = ['amount' => 'integer', 'balance_after' => 'integer'];

    protected static function booted(): void
    {
        static::updating(fn () => throw new LogicException('wallet_transactions is append-only'));
        static::deleting(fn () => throw new LogicException('wallet_transactions is append-only'));
    }
}
