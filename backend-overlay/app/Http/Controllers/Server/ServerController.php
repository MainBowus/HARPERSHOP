<?php

namespace App\Http\Controllers\Server;

use App\Http\Controllers\Controller;
use App\Models\Delivery;
use App\Models\MinecraftAccount;
use App\Services\DeliveryQueueService;
use App\Services\LinkService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

/** Endpoint สำหรับ HarperFunConnect เท่านั้น (ป้องกันด้วย VerifyServerSignature) */
class ServerController extends Controller
{
    public function publicStatus()
    {
        return response()->json(Cache::get('hf:server:status', [
            'online' => null,
            'max_players' => null,
            'plugin_version' => null,
            'at' => null,
        ]));
    }

    public function heartbeat(Request $request)
    {
        $data = $request->validate([
            'online' => ['nullable', 'integer', 'min:0'],
            'max_players' => ['nullable', 'integer', 'min:0'],
            'plugin_version' => ['nullable', 'string', 'max:32'],
        ]);
        Cache::put('hf:server:status', $data + ['at' => now()->toIso8601String()], 120);

        return response()->json(['ok' => true, 'time' => now()->toIso8601String()]);
    }

    /** Plugin ขอ token หลังตรวจ AuthMe login แล้ว: API เป็นผู้สร้าง token (สุ่มด้วย CSPRNG) */
    public function issueLinkToken(Request $request, LinkService $links)
    {
        $data = $request->validate([
            'uuid' => ['required', 'uuid'],
            'username' => ['required', 'string', 'regex:/^[A-Za-z0-9_]{1,16}$/'],
            'authenticated' => ['required', 'accepted'],
        ]);
        $token = $links->issueToken(strtolower($data['uuid']), $data['username']);

        return response()->json([
            'token' => $token,
            'expires_in' => config('harperfun.link.token_ttl_seconds'),
        ]);
    }

    public function deliveries(DeliveryQueueService $queue)
    {
        return response()->json(['deliveries' => $queue->claim()]);
    }

    public function ack(Request $request, int $id, DeliveryQueueService $queue)
    {
        $data = $request->validate([
            'result' => ['required', 'in:delivered,failed,offline'],
            'error' => ['nullable', 'string', 'max:500'],
        ]);
        $d = $queue->acknowledge(Delivery::findOrFail($id), $data['result'], $data['error'] ?? null);

        return response()->json(['id' => $d->id, 'status' => $d->status]);
    }

    /** อัปเดตชื่อ Minecraft ตาม UUID เมื่อผู้เล่นเปลี่ยนชื่อ */
    public function playerStatus(Request $request)
    {
        $data = $request->validate([
            'uuid' => ['required', 'uuid'],
            'username' => ['required', 'string', 'regex:/^[A-Za-z0-9_]{1,16}$/'],
        ]);
        MinecraftAccount::where('uuid', strtolower($data['uuid']))->update(['username' => $data['username']]);

        return response()->json(['ok' => true]);
    }
}
