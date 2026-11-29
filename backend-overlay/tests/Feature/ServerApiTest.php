<?php

namespace Tests\Feature;

use App\Models\Delivery;
use App\Models\ServerCredential;
use App\Services\DeliveryQueueService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ServerApiTest extends TestCase
{
    use RefreshDatabase;

    private function signed(string $method, string $path, array $body = [], ?int $ts = null, string $nonce = null, string $secret = 'topsecret')
    {
        $raw = $body ? json_encode($body) : '';
        $ts ??= time();
        $nonce ??= bin2hex(random_bytes(8));
        $sig = hash_hmac('sha256', implode("\n", [$ts, $nonce, $method, $path, hash('sha256', $raw)]), $secret);

        return $this->call($method, $path, [], [], [], [
            'CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json',
            'HTTP_X_HF_KEY' => 'hf_test', 'HTTP_X_HF_TIMESTAMP' => (string) $ts,
            'HTTP_X_HF_NONCE' => $nonce, 'HTTP_X_HF_SIGNATURE' => $sig,
        ], $raw);
    }

    protected function setUp(): void
    {
        parent::setUp();
        ServerCredential::create(['name' => 't', 'key_id' => 'hf_test', 'secret' => 'topsecret']);
    }

    public function test_valid_signature_passes_and_replay_fails(): void
    {
        $this->signed('POST', '/api/server/heartbeat', ['online' => 3], null, 'n1')->assertOk();
        $this->signed('POST', '/api/server/heartbeat', ['online' => 3], null, 'n1')->assertStatus(401);
    }

    public function test_wrong_secret_old_timestamp_and_missing_headers_fail(): void
    {
        $this->signed('POST', '/api/server/heartbeat', [], null, null, 'wrong')->assertStatus(401);
        $this->signed('POST', '/api/server/heartbeat', [], time() - 600)->assertStatus(401);
        $this->postJson('/api/server/heartbeat')->assertStatus(401);
    }

    public function test_link_token_endpoint_requires_authenticated_flag(): void
    {
        $uuid = '11111111-2222-3333-4444-555555555555';
        $this->signed('POST', '/api/server/link/token', ['uuid' => $uuid, 'username' => 'Steve', 'authenticated' => false])->assertStatus(422);
        $this->signed('POST', '/api/server/link/token', ['uuid' => $uuid, 'username' => 'Steve', 'authenticated' => true])
            ->assertOk()->assertJsonStructure(['token', 'expires_in']);
    }

    public function test_delivery_claim_lock_ack_and_retry(): void
    {
        $user = \App\Models\User::factory()->create();
        $product = \App\Models\Product::create([
            'name' => 'C', 'category' => 'coin', 'price' => 100, 'delivery_type' => 'coin',
            'delivery_config' => ['currency' => 'coin', 'amount' => 1], 'is_active' => true,
        ]);
        $order = \App\Models\Order::create(['user_id' => $user->id, 'product_id' => $product->id, 'quantity' => 1, 'unit_price' => 100, 'total_price' => 100, 'status' => 'delivering']);
        $d = Delivery::create([
            'order_id' => $order->id, 'minecraft_uuid' => '11111111-2222-3333-4444-555555555555',
            'delivery_type' => 'coin', 'delivery_config' => ['currency' => 'coin', 'amount' => 1, 'quantity' => 1],
            'status' => 'pending', 'idempotency_key' => 'delivery:order:'.$order->id,
        ]);

        $queue = app(DeliveryQueueService::class);
        $this->assertCount(1, $queue->claim());
        $this->assertCount(0, $queue->claim()); // ถูกล็อกแล้ว ดึงซ้ำไม่ได้

        $queue->acknowledge($d, 'failed', 'boom');
        $this->assertSame('pending', $d->fresh()->status);
        $this->assertNotNull($d->fresh()->next_retry_at);

        $queue->acknowledge($d->fresh(), 'delivered');
        $this->assertSame('delivered', $d->fresh()->status);
        $this->assertSame('completed', $order->fresh()->status);

        $queue->acknowledge($d->fresh(), 'failed', 'late'); // ack ซ้ำไม่ย้อนสถานะ
        $this->assertSame('delivered', $d->fresh()->status);
    }
}
