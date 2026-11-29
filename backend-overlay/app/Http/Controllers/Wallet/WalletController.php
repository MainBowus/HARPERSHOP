<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Wallet;
use App\Models\WalletTransaction;
use Illuminate\Http\Request;

class WalletController extends Controller
{
    public function show(Request $request)
    {
        $wallet = Wallet::firstOrCreate(['user_id' => $request->user()->id]);

        return response()->json(['balance' => $wallet->balance]);
    }

    public function transactions(Request $request)
    {
        return response()->json(
            WalletTransaction::where('user_id', $request->user()->id)->latest('id')->paginate(20)
        );
    }
}
