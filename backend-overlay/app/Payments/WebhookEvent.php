<?php

namespace App\Payments;

final class WebhookEvent
{
    public function __construct(
        public readonly string $id,
        public readonly string $type,
        public readonly ?string $chargeId,
    ) {}
}
