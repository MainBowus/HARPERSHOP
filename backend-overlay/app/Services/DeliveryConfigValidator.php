<?php

namespace App\Services;

use App\Exceptions\DomainException;
use Illuminate\Support\Facades\Validator;

/**
 * Whitelist ประเภทสินค้า + schema ของ delivery_config
 * เว็บไม่ส่งคำสั่ง Console ใดๆ Plugin เป็นผู้แปลง type+config เป็นการกระทำเอง
 */
class DeliveryConfigValidator
{
    public const RULES = [
        'luckperms_rank' => [
            'group' => ['required', 'regex:/^[a-z0-9_-]{1,32}$/'],
            'duration_days' => ['nullable', 'integer', 'min:1', 'max:3650'],
        ],
        'coin' => [
            'currency' => ['required', 'regex:/^[a-z0-9_-]{1,32}$/'],
            'amount' => ['required', 'integer', 'min:1', 'max:10000000'],
        ],
        'mmoitems' => [
            'item_type' => ['required', 'regex:/^[A-Z0-9_]{1,32}$/'],
            'item_id' => ['required', 'regex:/^[A-Z0-9_]{1,64}$/'],
            'amount' => ['required', 'integer', 'min:1', 'max:64'],
        ],
    ];

    public static function types(): array
    {
        return array_keys(self::RULES);
    }

    public static function validate(string $type, array $config): array
    {
        if (! isset(self::RULES[$type])) {
            throw new DomainException('delivery_type ไม่อยู่ใน whitelist', 'invalid_delivery_type');
        }
        $validator = Validator::make($config, self::RULES[$type]);
        if ($validator->fails()) {
            throw new DomainException('delivery_config ไม่ถูกต้อง: '.$validator->errors()->first(), 'invalid_delivery_config');
        }

        // ตัด key ที่ไม่ได้อยู่ใน schema ทิ้ง
        return array_intersect_key($validator->validated(), self::RULES[$type]);
    }
}
