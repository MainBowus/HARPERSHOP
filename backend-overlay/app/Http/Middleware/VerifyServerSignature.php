<?php

namespace App\Http\Middleware;

use App\Models\ServerCredential;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

/**
 * Server API authentication (HMAC-SHA256)
 *
 * Headers: X-HF-Key, X-HF-Timestamp (unix sec), X-HF-Nonce, X-HF-Signature (hex)
 * Signed string:
 *   timestamp \n nonce \n METHOD \n path[?query] \n sha256(body)
 */
class VerifyServerSignature
{
    public function handle(Request $request, Closure $next)
    {
        $keyId = (string) $request->header('X-HF-Key');
        $timestamp = (string) $request->header('X-HF-Timestamp');
        $nonce = (string) $request->header('X-HF-Nonce');
        $signature = strtolower((string) $request->header('X-HF-Signature'));

        if ($keyId === '' || $nonce === '' || $signature === '' || ! ctype_digit($timestamp)) {
            return $this->deny();
        }

        $tolerance = config('harperfun.server_api.timestamp_tolerance_seconds');
        if (abs(time() - (int) $timestamp) > $tolerance) {
            return $this->deny();
        }

        $credential = ServerCredential::where('key_id', $keyId)->where('is_active', true)->first();
        if (! $credential) {
            return $this->deny();
        }

        $path = $request->getPathInfo();
        if ($request->getQueryString()) {
            $path .= '?'.$request->getQueryString();
        }

        $payload = implode("\n", [
            $timestamp, $nonce, strtoupper($request->method()), $path, hash('sha256', $request->getContent()),
        ]);
        $expected = hash_hmac('sha256', $payload, $credential->secret);

        if (! hash_equals($expected, $signature)) {
            return $this->deny();
        }

        // กัน replay: nonce ใช้ได้ครั้งเดียวภายในหน้าต่างเวลา
        if (! Cache::add("hf:nonce:{$keyId}:{$nonce}", 1, $tolerance * 2)) {
            return $this->deny();
        }

        $credential->forceFill(['last_seen_at' => now()])->save();
        $request->attributes->set('server_credential', $credential);

        return $next($request);
    }

    private function deny()
    {
        return response()->json(['message' => 'Unauthorized server'], 401);
    }
}
