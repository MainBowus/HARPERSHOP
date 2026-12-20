<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Minecraft\LinkController;
use App\Http\Controllers\Payment\PaymentController;
use App\Http\Controllers\Server\ServerController;
use App\Http\Controllers\Shop\OrderController;
use App\Http\Controllers\Shop\ProductController;
use App\Http\Controllers\Wallet\WalletController;
use Illuminate\Support\Facades\Route;

// ---------- Public ----------
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:auth');
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:auth');
Route::get('/shop/products', [ProductController::class, 'index']);
Route::get('/shop/products/{id}', [ProductController::class, 'show'])->whereNumber('id');
Route::get('/server/status', [ServerController::class, 'publicStatus']);

// Webhook จาก Gateway: ยืนยันด้วยลายเซ็น + ถามสถานะซ้ำกับ Gateway
Route::post('/payments/webhook', [PaymentController::class, 'webhook'])->middleware('throttle:120,1');

// ---------- Player (Sanctum SPA cookie) ----------
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/player/profile', [AuthController::class, 'profile']);

    Route::post('/minecraft/link/verify', [LinkController::class, 'verify'])->middleware('throttle:link-verify');
    Route::get('/minecraft/account', [LinkController::class, 'account']);

    Route::get('/wallet', [WalletController::class, 'show']);
    Route::get('/wallet/transactions', [WalletController::class, 'transactions']);

    Route::post('/payments/promptpay', [PaymentController::class, 'create'])->middleware('throttle:payments');
    Route::get('/payments/{id}', [PaymentController::class, 'show'])->whereNumber('id');

    Route::post('/shop/orders', [OrderController::class, 'store'])->middleware('throttle:purchase');
    Route::get('/shop/orders', [OrderController::class, 'index']);
});

// ---------- Server API (HMAC signature) ----------
Route::prefix('server')->middleware(['server.sig', 'throttle:600,1'])->group(function () {
    Route::post('/heartbeat', [ServerController::class, 'heartbeat']);
    Route::post('/link/token', [ServerController::class, 'issueLinkToken']);
    Route::get('/deliveries', [ServerController::class, 'deliveries']);
    Route::post('/deliveries/{id}/ack', [ServerController::class, 'ack'])->whereNumber('id');
    Route::post('/player/status', [ServerController::class, 'playerStatus']);
});

// ---------- Admin ----------
Route::prefix('admin')->middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::get('/overview', [AdminController::class, 'overview']);
    Route::get('/users', [AdminController::class, 'users']);
    Route::post('/users/{userId}/wallet', [AdminController::class, 'adjustWallet'])->whereNumber('userId');
    Route::get('/orders', [AdminController::class, 'orders']);
    Route::post('/orders/{id}/refund', [AdminController::class, 'refundOrder'])->whereNumber('id');
    Route::get('/payments', [AdminController::class, 'payments']);
    Route::get('/deliveries', [AdminController::class, 'deliveries']);
    Route::post('/deliveries/{id}/retry', [AdminController::class, 'retryDelivery'])->whereNumber('id');
    Route::get('/products', [AdminController::class, 'products']);
    Route::post('/products', [AdminController::class, 'storeProduct']);
    Route::put('/products/{id}', [AdminController::class, 'updateProduct'])->whereNumber('id');
    Route::post('/server-keys', [AdminController::class, 'createServerKey']);
    Route::get('/logs', [AdminController::class, 'logs']);
});
