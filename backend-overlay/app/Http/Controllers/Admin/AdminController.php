<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\{AdminLog, Delivery, Order, Payment, Product, ServerCredential, User};
use App\Services\{AdminLogger, DeliveryConfigValidator, WalletService};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function overview()
    {
        return response()->json([
            'users' => User::count(),
            'orders' => Order::count(),
            'deposits_total' => (int) Payment::where('status', 'paid')->sum('amount'),
            'pending_deliveries' => Delivery::whereIn('status', ['pending', 'processing'])->count(),
            'failed_deliveries' => Delivery::where('status', 'failed')->count(),
        ]);
    }

    public function users(Request $request)
    {
        $q = User::with('wallet:user_id,balance', 'minecraftAccount:user_id,username')->latest('id');
        if ($s = $request->query('q')) {
            $q->where(fn ($w) => $w->where('username', 'like', "%{$s}%")->orWhere('email', 'like', "%{$s}%"));
        }

        return response()->json($q->paginate(30));
    }

    public function orders() { return response()->json(Order::with('product:id,name', 'user:id,username', 'delivery:id,order_id,status,last_error')->latest('id')->paginate(30)); }
    public function payments() { return response()->json(Payment::with('user:id,username')->latest('id')->paginate(30)); }
    public function deliveries() { return response()->json(Delivery::with('order:id,user_id')->latest('id')->paginate(30)); }
    public function logs() { return response()->json(AdminLog::with('admin:id,username')->latest('id')->paginate(50)); }

    public function retryDelivery(Request $request, int $id)
    {
        $d = Delivery::where('status', 'failed')->findOrFail($id);
        $d->update(['status' => 'pending', 'attempts' => 0, 'next_retry_at' => null, 'locked_until' => null]);
        $d->order()->update(['status' => 'delivering']);
        AdminLogger::log($request, 'delivery.retry', ['delivery_id' => $id]);

        return response()->json(['status' => $d->status]);
    }

    public function adjustWallet(Request $request, int $userId, WalletService $wallet)
    {
        $data = $request->validate([
            'amount_satang' => ['required', 'integer', 'not_in:0'],
            'reason' => ['required', 'string', 'max:200'],
        ]);
        $key = 'admin:'.Str::uuid();
        $tx = $data['amount_satang'] > 0
            ? $wallet->credit($userId, $data['amount_satang'], 'admin_adjustment', $key, null, $data['reason'])
            : $wallet->debit($userId, $data['amount_satang'], 'admin_adjustment', $key, null, $data['reason']);
        AdminLogger::log($request, 'wallet.adjust', ['user_id' => $userId] + $data);

        return response()->json($tx);
    }

    /** คืนเงินเมื่อส่งของไม่สำเร็จ: เพิ่มรายการ refund ใหม่ ไม่แก้ประวัติเดิม */
    public function refundOrder(Request $request, int $id, WalletService $wallet)
    {
        $order = DB::transaction(function () use ($id, $wallet) {
            $order = Order::whereKey($id)->lockForUpdate()->firstOrFail();
            if ($order->status !== 'delivery_failed') {
                abort(422, 'คืนเงินได้เฉพาะคำสั่งซื้อที่ส่งของไม่สำเร็จ');
            }
            $wallet->credit($order->user_id, $order->total_price, 'refund', "order:{$order->id}:refund", "order:{$order->id}", 'คืนเงินคำสั่งซื้อ');
            $order->update(['status' => 'refunded']);
            Delivery::where('order_id', $order->id)->where('status', 'failed')->update(['last_error' => 'refunded']);

            return $order;
        });
        AdminLogger::log($request, 'order.refund', ['order_id' => $id]);

        return response()->json(['status' => $order->status]);
    }

    public function products() { return response()->json(Product::latest('id')->get()); }

    public function storeProduct(Request $request)
    {
        $product = Product::create($this->validated($request));
        AdminLogger::log($request, 'product.create', ['id' => $product->id]);

        return response()->json($product, 201);
    }

    public function updateProduct(Request $request, int $id)
    {
        $product = Product::findOrFail($id);
        $product->update($this->validated($request));
        AdminLogger::log($request, 'product.update', ['id' => $id]);

        return response()->json($product);
    }

    public function createServerKey(Request $request)
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:64']]);
        $secret = Str::random(64);
        $cred = ServerCredential::create(['name' => $data['name'], 'key_id' => 'hf_'.Str::lower(Str::random(24)), 'secret' => $secret]);
        AdminLogger::log($request, 'server_key.create', ['key_id' => $cred->key_id]);

        // secret แสดงครั้งเดียวเท่านั้น
        return response()->json(['key_id' => $cred->key_id, 'secret' => $secret], 201);
    }

    private function validated(Request $request): array
    {
        $d = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image_url' => ['nullable', 'url', 'max:255'],
            'price' => ['required', 'integer', 'min:1'],
            'category' => ['required', 'in:rank,coin,mmoitems,cosmetic'],
            'stock' => ['nullable', 'integer', 'min:0'],
            'delivery_type' => ['required', 'in:'.implode(',', DeliveryConfigValidator::types())],
            'delivery_config' => ['required', 'array'],
            'is_active' => ['boolean'],
        ]);
        $d['delivery_config'] = DeliveryConfigValidator::validate($d['delivery_type'], $d['delivery_config']);

        return $d;
    }
}
