<?php

namespace Tests\Feature;

use App\Models\Payment;
use App\Models\User;
use App\Payments\PaymentGateway;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Support\FakeGateway;
use Tests\TestCase;

class PaymentWebhookTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        FakeGateway::$charges = [];
        FakeGateway::$validSignature = true;
        $this->app->bind(PaymentGateway::class, FakeGateway::class);
    }

    private function createPayment(User $u, int $baht = 100): Payment
    {
        $res = $this->actingAs($u)->postJson('/api/payments/promptpay', ['amount_baht' => $baht])->assertCreated();

        return Payment::findOrFail($res->json('id'));
    }

    private function hook(string $eventId, string $chargeId)
    {
        return $this->postJson('/api/payments/webhook', ['id' => $eventId, 'charge_id' => $chargeId]);
    }

    public function test_paid_webhook_credits_wallet_once(): void
    {
        $u = User::factory()->create();
        $p = $this->createPayment($u);
        FakeGateway::markSuccessful($p->gateway_reference);

        $this->hook('evt_1', $p->gateway_reference)->assertOk()->assertJson(['result' => 'processed']);
        $this->hook('evt_1', $p->gateway_reference)->assertOk()->assertJson(['result' => 'duplicate']);
        $this->hook('evt_2', $p->gateway_reference)->assertOk(); // event ใหม่ แต่ payment paid แล้ว

        $this->assertSame(10000, $u->wallet->fresh()->balance);
        $this->assertSame('paid', $p->fresh()->status);
    }

    public function test_bad_signature_is_rejected(): void
    {
        $u = User::factory()->create();
        $p = $this->createPayment($u);
        FakeGateway::markSuccessful($p->gateway_reference);
        FakeGateway::$validSignature = false;

        $this->hook('evt_x', $p->gateway_reference)->assertStatus(401);
        $this->assertSame(0, $u->wallet->fresh()->balance);
    }

    public function test_unpaid_charge_does_not_credit_even_if_webhook_arrives(): void
    {
        $u = User::factory()->create();
        $p = $this->createPayment($u);

        $this->hook('evt_y', $p->gateway_reference)->assertOk();
        $this->assertSame(0, $u->wallet->fresh()->balance);
        $this->assertSame('pending', $p->fresh()->status);
    }

    public function test_amount_mismatch_is_not_credited(): void
    {
        $u = User::factory()->create();
        $p = $this->createPayment($u, 100);
        FakeGateway::markSuccessful($p->gateway_reference, 1);

        $this->hook('evt_z', $p->gateway_reference)->assertOk();
        $this->assertSame(0, $u->wallet->fresh()->balance);
        $this->assertSame('failed', $p->fresh()->status);
    }

    public function test_amount_limits(): void
    {
        $u = User::factory()->create();
        $this->actingAs($u)->postJson('/api/payments/promptpay', ['amount_baht' => 1])->assertStatus(422);
    }
}
