<?php

namespace Tests\Feature;

use App\Exceptions\DomainException;
use App\Models\User;
use App\Models\WalletTransaction;
use App\Services\WalletService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WalletServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_credit_and_debit_update_balance_and_ledger(): void
    {
        $u = User::factory()->create();
        $w = app(WalletService::class);

        $w->credit($u->id, 10000, 'deposit', 'k1');
        $tx = $w->debit($u->id, 2500, 'purchase', 'k2');

        $this->assertSame(7500, $u->wallet->fresh()->balance);
        $this->assertSame(-2500, $tx->amount);
        $this->assertSame(7500, $tx->balance_after);
    }

    public function test_same_idempotency_key_is_applied_once(): void
    {
        $u = User::factory()->create();
        $w = app(WalletService::class);

        $w->credit($u->id, 5000, 'deposit', 'dup');
        $w->credit($u->id, 5000, 'deposit', 'dup');

        $this->assertSame(5000, $u->wallet->fresh()->balance);
        $this->assertSame(1, WalletTransaction::count());
    }

    public function test_cannot_go_negative(): void
    {
        $u = User::factory()->create();
        $this->expectException(DomainException::class);
        app(WalletService::class)->debit($u->id, 1, 'purchase', 'neg');
    }

    public function test_ledger_is_append_only(): void
    {
        $u = User::factory()->create();
        $tx = app(WalletService::class)->credit($u->id, 100, 'deposit', 'ao');

        $this->expectException(\LogicException::class);
        $tx->update(['amount' => 999]);
    }
}
