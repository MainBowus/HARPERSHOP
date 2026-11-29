<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Product;

class ProductController extends Controller
{
    private const PUBLIC = ['id', 'name', 'description', 'image_url', 'price', 'category', 'stock'];

    public function index()
    {
        return response()->json(
            Product::where('is_active', true)->orderBy('category')->orderBy('price')->get(self::PUBLIC)
        );
    }

    public function show(int $id)
    {
        return response()->json(Product::where('is_active', true)->findOrFail($id, self::PUBLIC));
    }
}
