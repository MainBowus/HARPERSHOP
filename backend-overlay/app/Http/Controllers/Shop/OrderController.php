<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Services\OrderService;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function store(Request $request, OrderService $orders)
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer'],
            'quantity' => ['sometimes', 'integer', 'min:1', 'max:20'],
        ]);
        $order = $orders->purchase($request->user(), $data['product_id'], $data['quantity'] ?? 1);

        return response()->json($this->view($order), 201);
    }

    public function index(Request $request)
    {
        $orders = $request->user()->orders()->with('product:id,name', 'delivery:id,order_id,status')->latest('id')->paginate(20);

        return response()->json($orders->through(fn ($o) => $this->view($o)));
    }

    private function view($o): array
    {
        return [
            'id' => $o->id, 'product' => $o->product?->name, 'quantity' => $o->quantity,
            'total_price' => $o->total_price, 'status' => $o->status,
            'delivery_status' => $o->delivery?->status, 'created_at' => $o->created_at,
        ];
    }
}
