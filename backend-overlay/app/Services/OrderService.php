<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Delivery;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class OrderService
{
    public function __construct(private WalletService $wallet) {}

    public function purchase(User $user, int $productId, int $quantity): Order
    {
        if ($quantity < 1 || $quantity > 20) {
            throw new DomainException('จำนวนต้องอยู่ระหว่าง 1-20', 'invalid_quantity');
        }

        $account = $user->minecraftAccount;
        if (! $account) {
            throw new DomainException('ต้องเชื่อมบัญชี Minecraft ก่อนซื้อสินค้า', 'not_linked');
        }

        return DB::transaction(function () use ($user, $productId, $quantity, $account) {
            // ราคา/สถานะ/สต็อก อ่านจาก DB เท่านั้น ไม่เชื่อค่าจาก client
            $product = Product::whereKey($productId)->lockForUpdate()->first();
            if (! $product || ! $product->is_active) {
                throw new DomainException('ไม่พบสินค้าหรือสินค้าปิดขาย', 'product_unavailable');
            }
            if ($product->stock !== null) {
                if ($product->stock < $quantity) {
                    throw new DomainException('สินค้าหมด', 'out_of_stock');
                }
                $product->decrement('stock', $quantity);
            }

            $order = Order::create([
                'user_id' => $user->id,
                'product_id' => $product->id,
                'quantity' => $quantity,
                'unit_price' => $product->price,
                'total_price' => $product->price * $quantity,
                'status' => 'delivering',
            ]);

            // throw เมื่อเงินไม่พอ -> transaction ถูก rollback ทั้งหมด (สต็อก, order)
            $this->wallet->debit(
                $user->id, $order->total_price, 'purchase', "order:{$order->id}:purchase",
                "order:{$order->id}", "ซื้อ {$product->name} x{$quantity}"
            );

            $config = $product->delivery_config;
            $config['quantity'] = $quantity;

            Delivery::create([
                'order_id' => $order->id,
                'minecraft_uuid' => $account->uuid,
                'delivery_type' => $product->delivery_type,
                'delivery_config' => $config,
                'status' => 'pending',
                'idempotency_key' => "delivery:order:{$order->id}",
            ]);

            return $order->load('product', 'delivery');
        });
    }
}
