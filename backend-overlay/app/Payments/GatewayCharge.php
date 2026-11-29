<?php

namespace App\Payments;

final class GatewayCharge
{
    /** @param 'pending'|'successful'|'failed'|'expired' $status */
    public function __construct(
        public readonly string $id,
        public readonly int $amount,
        public readonly string $status,
        public readonly ?string $qrImageUrl = null,
    ) {}
}
