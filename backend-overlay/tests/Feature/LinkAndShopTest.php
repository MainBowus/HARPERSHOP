<?php

namespace Tests\Feature;

use App\Models\Delivery;
use App\Models\LinkToken;
use App\Models\Product;
use App\Models\User;
use App\Services\LinkService;
use App\Services\WalletService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LinkAndShopTest extends TestCase
{
    use RefreshDatabase;

    private const UUID = '11111111-2222-3333-4444-555555555555';

    private function linked(): User
    {
        $u = User::factory()->create();
        $token = app(LinkService::class)->issueToken(self::UUID, 'Steve');
        $this->actingAs($u)->postJson('/api/minecraft/link/verify', ['token' => $token])->assertOk();

        return $u;
    }

    public function test_token_is_single_use_and_hashed(): void
    {
        $token = app(LinkService::class)->issueToken(self::UUID, 'Steve');
        $this->assertDatabaseMissing('link_tokens', ['token_hash' => $token]);

        $a = User::factory()->create();
        $b = User::factory()->create();
        $this->actingAs($a)->postJson('/api/minecraft/link/verify', ['token' => $token])->assertOk();
        $this->actingAs($b)->postJson('/api/minecraft/link/verify', ['token' => $token])->assertStatus(422);
    }

    public function test_expired_token_is_rejected(): void
    {
        $token = app(LinkService::class)->issueToken(self::UUID, 'Steve');
        LinkToken::query()->update(['expires_at' => now()->subSecond()]);

        $this->actingAs(User::factory()->create())
            ->postJson('/api/minecraft/link/verify', ['token' => $token])->assertStatus(422);
    }

    public function test_uuid_cannot_be_linked_twice(): void
    {
        $this->linked();
        $this->expectException(\App\Exceptions\DomainException::class);
        app(LinkService::class)->issueToken(self::UUID, 'Steve');
    }

    public function test_purchase_debits_wallet_and_creates_delivery(): void
    {
        $u = $this->linked();
        app(WalletService::class)->credit($u->id, 20000, 'deposit', 'seed');
        $p = Product::create([
            'name' => 'VIP', 'category' => 'rank', 'price' => 9900, 'delivery_type' => 'luckperms_rank',
            'delivery_config' => ['group' => 'vip'], 'is_active' => true, 'stock' => 5,
        ]);

        $this->actingAs($u)->postJson('/api/shop/orders', ['product_id' => $p->id, 'quantity' => 2])->assertCreated();

        $this->assertSame(200, $u->wallet->fresh()->balance);
        $this->assertSame(3, $p->fresh()->stock);
        $d = Delivery::first();
        $this->assertSame(self::UUID, $d->minecraft_uuid);
        $this->assertSame('pending', $d->status);
    }

    public function test_insufficient_funds_rolls_everything_back(): void
    {
        $u = $this->linked();
        $p = Product::create([
            'name' => 'VIP', 'category' => 'rank', 'price' => 9900, 'delivery_type' => 'luckperms_rank',
            'delivery_config' => ['group' => 'vip'], 'is_active' => true, 'stock' => 5,
        ]);

        $this->actingAs($u)->postJson('/api/shop/orders', ['product_id' => $p->id])->assertStatus(422);

        $this->assertSame(5, $p->fresh()->stock);
        $this->assertSame(0, Delivery::count());
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_purchase_requires_linked_account(): void
    {
        $u = User::factory()->create();
        $p = Product::create([
            'name' => 'VIP', 'category' => 'rank', 'price' => 100, 'delivery_type' => 'luckperms_rank',
            'delivery_config' => ['group' => 'vip'], 'is_active' => true,
        ]);
        $this->actingAs($u)->postJson('/api/shop/orders', ['product_id' => $p->id])->assertStatus(422);
    }
}
