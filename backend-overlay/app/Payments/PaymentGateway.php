<?php

namespace App\Payments;

use DateTimeInterface;

/** Payment Adapter: เปลี่ยน Gateway ได้โดย implement interface นี้แล้วแก้ HF_PAYMENT_GATEWAY */
interface PaymentGateway
{
    public function name(): string;

    public function createPromptPayCharge(int $amountSatang, string $idempotencyKey, array $metadata, DateTimeInterface $expiresAt): GatewayCharge;

    /** ดึงสถานะล่าสุดจาก Gateway โดยตรง (แหล่งความจริงเดียว ไม่เชื่อ payload ของ webhook) */
    public function retrieveCharge(string $chargeId): GatewayCharge;

    public function verifyWebhookSignature(string $rawBody, array $headers): bool;

    public function parseWebhook(string $rawBody): ?WebhookEvent;
}
