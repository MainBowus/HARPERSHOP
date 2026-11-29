<?php

return [
    // จำนวนเงินทั้งหมดในระบบเก็บเป็นสตางค์ (bigint) 100 สตางค์ = 1 บาท
    'topup' => [
        'min' => (int) env('HF_TOPUP_MIN_SATANG', 2000),      // 20 บาท
        'max' => (int) env('HF_TOPUP_MAX_SATANG', 5000000),   // 50,000 บาท
        'qr_ttl_minutes' => (int) env('HF_QR_TTL_MINUTES', 15),
    ],
    'link' => [
        'token_ttl_seconds' => 300,
    ],
    'delivery' => [
        'max_attempts' => 5,
        'lock_seconds' => 120,
        'batch_size' => 10,
    ],
    'server_api' => [
        'timestamp_tolerance_seconds' => 60,
    ],
    'gateway' => env('HF_PAYMENT_GATEWAY', 'opn'),
    'opn' => [
        'secret_key' => env('OPN_SECRET_KEY'),
        'webhook_secret' => env('OPN_WEBHOOK_SECRET'),
        'api_base' => env('OPN_API_BASE', 'https://api.omise.co'),
    ],
];
