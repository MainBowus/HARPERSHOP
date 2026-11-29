<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /** สินค้าตัวอย่าง: group/item_id ต้องตรงกับ LuckPerms/MMOItems จริงบนเซิร์ฟเวอร์ */
    public function run(): void
    {
        $items = [
            ['VIP', 'rank', 9900, 'luckperms_rank', ['group' => 'vip', 'duration_days' => 30], 'สิทธิ์ VIP 30 วัน'],
            ['MVP', 'rank', 19900, 'luckperms_rank', ['group' => 'mvp', 'duration_days' => 30], 'สิทธิ์ MVP 30 วัน'],
            ['Legend', 'rank', 49900, 'luckperms_rank', ['group' => 'legend'], 'สิทธิ์ Legend ถาวร'],
            ['Coin 1,000', 'coin', 10000, 'coin', ['currency' => 'coin', 'amount' => 1000], 'เหรียญในเกม 1,000'],
            ['Coin 5,500 (โบนัส)', 'coin', 50000, 'coin', ['currency' => 'coin', 'amount' => 5500], 'เหรียญในเกม 5,500 รวมโบนัส'],
            ['ดาบเพลิงทมิฬ', 'mmoitems', 29900, 'mmoitems', ['item_type' => 'SWORD', 'item_id' => 'DARK_FLAME_SWORD', 'amount' => 1], 'อาวุธ MMOItems (ตัวอย่าง)'],
        ];
        foreach ($items as [$name, $cat, $price, $type, $cfg, $desc]) {
            Product::firstOrCreate(['name' => $name], [
                'category' => $cat, 'price' => $price, 'delivery_type' => $type,
                'delivery_config' => $cfg, 'description' => $desc, 'is_active' => true,
            ]);
        }
    }
}
