<?php

namespace Tests\Support;

use App\Payments\GatewayCharge;
use App\Payments\PaymentGateway;
use App\Payments\WebhookEvent;
use DateTimeInterface;

/** Gateway จำลองสำหรับเทสต์ */
class FakeGateway implements PaymentGateway
{
    /** @var array<string,GatewayCharge> */
    public static array $charges = [];
    public static bool $validSignature = true;

    public function name(): string { return 'fake'; }

    public function createPromptPayCharge(int $amountSatang, string $idempotencyKey, array $metadata, DateTimeInterface $expiresAt): GatewayCharge
    {
        $id = 'chrg_'.substr(md5($idempotencyKey), 0, 12);

        return self::$charges[$id] = new GatewayCharge($id, $amountSatang, 'pending', 'https://example.test/qr.png');
    }

    public function retrieveCharge(string $chargeId): GatewayCharge
    {
        return self::$charges[$chargeId];
    }

    public function verifyWebhookSignature(string $rawBody, array $headers): bool
    {
        return self::$validSignature;
    }

    public function parseWebhook(string $rawBody): ?WebhookEvent
    {
        $d = json_decode($rawBody, true);

        return new WebhookEvent($d['id'], 'charge.complete', $d['charge_id']);
    }

    public static function markSuccessful(string $chargeId, ?int $amount = null): void
    {
        $c = self::$charges[$chargeId];
        self::$charges[$chargeId] = new GatewayCharge($c->id, $amount ?? $c->amount, 'successful', $c->qrImageUrl);
    }
}
