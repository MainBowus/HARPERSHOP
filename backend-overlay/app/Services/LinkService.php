<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\LinkToken;
use App\Models\MinecraftAccount;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class LinkService
{
    // ไม่ใช้ตัวที่สับสนง่าย (0/O, 1/I)
    private const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    /** เรียกโดย Plugin (ผ่าน Server API) หลังตรวจว่าผู้เล่น login AuthMe แล้ว */
    public function issueToken(string $uuid, string $username): string
    {
        if (MinecraftAccount::where('uuid', $uuid)->exists()) {
            throw new DomainException('บัญชี Minecraft นี้ถูกเชื่อมแล้ว', 'already_linked');
        }

        $token = $this->generate();

        DB::transaction(function () use ($uuid, $username, $token) {
            LinkToken::where('uuid', $uuid)->whereNull('used_at')->update(['used_at' => now()]); // ยกเลิก token เก่า
            LinkToken::create([
                'uuid' => $uuid,
                'username' => $username,
                'token_hash' => $this->hash($token),
                'expires_at' => now()->addSeconds(config('harperfun.link.token_ttl_seconds')),
            ]);
        });

        return $token;
    }

    public function verify(User $user, string $input): MinecraftAccount
    {
        $token = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $input));

        return DB::transaction(function () use ($user, $token) {
            $row = LinkToken::where('token_hash', $this->hash($token))->lockForUpdate()->first();

            if (! $row || $row->used_at || $row->expires_at->isPast()) {
                throw new DomainException('Token ไม่ถูกต้องหรือหมดอายุ', 'invalid_token');
            }
            if (MinecraftAccount::where('user_id', $user->id)->exists()) {
                throw new DomainException('บัญชีเว็บนี้เชื่อม Minecraft แล้ว', 'user_already_linked');
            }
            if (MinecraftAccount::where('uuid', $row->uuid)->exists()) {
                throw new DomainException('บัญชี Minecraft นี้ถูกเชื่อมแล้ว', 'already_linked');
            }

            $row->update(['used_at' => now()]);

            return MinecraftAccount::create([
                'user_id' => $user->id,
                'uuid' => $row->uuid,
                'username' => $row->username,
                'linked_at' => now(),
            ]);
        });
    }

    private function generate(): string
    {
        $out = '';
        for ($i = 0; $i < 8; $i++) {
            $out .= self::ALPHABET[random_int(0, strlen(self::ALPHABET) - 1)];
        }

        return $out;
    }

    private function hash(string $token): string
    {
        return hash('sha256', $token);
    }
}
