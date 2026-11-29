<?php

namespace App\Http\Controllers\Minecraft;

use App\Http\Controllers\Controller;
use App\Services\LinkService;
use Illuminate\Http\Request;

class LinkController extends Controller
{
    public function verify(Request $request, LinkService $links)
    {
        $data = $request->validate(['token' => ['required', 'string', 'max:32']]);
        $account = $links->verify($request->user(), $data['token']);

        return response()->json($account->only(['uuid', 'username', 'linked_at']));
    }

    public function account(Request $request)
    {
        return response()->json($request->user()->minecraftAccount?->only(['uuid', 'username', 'linked_at']));
    }
}
