<?php

namespace App\Payments;

use DateTimeInterface;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Opn Payments (Omise) — PromptPay
 * อ้างอิง: https://docs.opn.ooo  (ตรวจรูปแบบ webhook signature กับเอกสารล่าสุดก่อนขึ้น Production)
 */
class OpnGateway implements PaymentGateway
{
    public function name(): string { return 'opn'; }

    public function createPromptPayCharge(int $amountSatang, string $idempotencyKey, array $metadata, DateTimeInterface $expiresAt): GatewayCharge
    {
        $form = [
            'amount' => $amountSatang,
            'currency' => 'thb',
            'source' => ['type' => 'promptpay'],
            'expires_at' => $expiresAt->format('Y-m-d\TH:i:s\Z'),
            'metadata' => $metadata,
        ];

        $res = $this->http()->withHeaders(['Idempotency-Key' => $idempotencyKey])
            ->asForm()->post('/charges', $form);

        if (! $res->successful()) {
            throw new RuntimeException('Opn create charge failed: '.$res->status());
        }

        return $this->toCharge($res->json());
    }

    public function retrieveCharge(string $chargeId): GatewayCharge
    {
        $res = $this->http()->get('/charges/'.urlencode($chargeId));
        if (! $res->successful()) {
            throw new RuntimeException('Opn retrieve charge failed: '.$res->status());
        }

        return $this->toCharge($res->json());
    }

    /** signed payload = "{timestamp}.{raw body}" , HMAC-SHA256 ด้วย webhook secret (base64-decoded) */
    public function verifyWebhookSignature(string $rawBody, array $headers): bool
    {
        $secret = config('harperfun.opn.webhook_secret');
        $timestamp = $headers['omise-signature-timestamp'][0] ?? null;
        $signatures = $headers['omise-signature'][0] ?? null;
        if (! $secret || ! $timestamp || ! $signatures) {
            return false;
        }
        if (abs(time() - (int) strtotime($timestamp)) > 300 && abs(time() - (int) $timestamp) > 300) {
            return false;
        }

        $expected = hash_hmac('sha256', $timestamp.'.'.$rawBody, base64_decode($secret, true) ?: $secret);
        foreach (explode(',', $signatures) as $sig) {
            if (hash_equals($expected, trim($sig))) {
                return true;
            }
        }

        return false;
    }

    public function parseWebhook(string $rawBody): ?WebhookEvent
    {
        $data = json_decode($rawBody, true);
        if (! is_array($data) || empty($data['id']) || empty($data['key'])) {
            return null;
        }
        $chargeId = ($data['data']['object'] ?? null) === 'charge' ? ($data['data']['id'] ?? null) : null;

        return new WebhookEvent($data['id'], $data['key'], $chargeId);
    }

    private function http()
    {
        return Http::baseUrl(config('harperfun.opn.api_base'))
            ->withBasicAuth((string) config('harperfun.opn.secret_key'), '')
            ->acceptJson()->timeout(15);
    }

    private function toCharge(array $c): GatewayCharge
    {
        $status = match (true) {
            ($c['status'] ?? '') === 'successful' && ($c['paid'] ?? false) => 'successful',
            ($c['status'] ?? '') === 'expired' => 'expired',
            ($c['status'] ?? '') === 'failed' => 'failed',
            default => 'pending',
        };

        return new GatewayCharge(
            $c['id'],
            (int) $c['amount'],
            $status,
            $c['source']['scannable_code']['image']['download_uri'] ?? null,
        );
    }
}
