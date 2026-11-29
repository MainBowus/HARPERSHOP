<?php

namespace App\Services;

use App\Models\Delivery;
use Illuminate\Support\Facades\DB;

class DeliveryQueueService
{
    /** Plugin ดึงงานแล้วล็อกไว้ ไม่ให้ดึงซ้ำจนกว่า lock จะหมดอายุ */
    public function claim(?int $limit = null): array
    {
        $limit ??= config('harperfun.delivery.batch_size');
        $max = config('harperfun.delivery.max_attempts');
        $lock = config('harperfun.delivery.lock_seconds');

        return DB::transaction(function () use ($limit, $max, $lock) {
            $jobs = Delivery::where('attempts', '<', $max)
                ->where(function ($q) {
                    $q->where(fn ($p) => $p->where('status', 'pending')
                        ->where(fn ($r) => $r->whereNull('next_retry_at')->orWhere('next_retry_at', '<=', now())))
                      ->orWhere(fn ($p) => $p->where('status', 'processing')->where('locked_until', '<', now()));
                })
                ->orderBy('id')->limit($limit)->lockForUpdate()->get();

            foreach ($jobs as $job) {
                $job->update([
                    'status' => 'processing',
                    'attempts' => $job->attempts + 1,
                    'locked_until' => now()->addSeconds($lock),
                ]);
            }

            return $jobs->map(fn (Delivery $d) => [
                'id' => $d->id,
                'minecraft_uuid' => $d->minecraft_uuid,
                'delivery_type' => $d->delivery_type,
                'delivery_config' => $d->delivery_config,
                'idempotency_key' => $d->idempotency_key,
                'attempt' => $d->attempts,
            ])->all();
        });
    }

    /** @param 'delivered'|'failed'|'offline' $result */
    public function acknowledge(Delivery $delivery, string $result, ?string $error = null): Delivery
    {
        return DB::transaction(function () use ($delivery, $result, $error) {
            $d = Delivery::whereKey($delivery->id)->lockForUpdate()->first();
            if ($d->status === 'delivered') {
                return $d; // idempotent
            }

            $max = config('harperfun.delivery.max_attempts');

            if ($result === 'delivered') {
                $d->update(['status' => 'delivered', 'delivered_at' => now(), 'locked_until' => null, 'last_error' => null]);
                $d->order()->update(['status' => 'completed']);
            } elseif ($result === 'offline') {
                // ผู้เล่นออฟไลน์: ไม่นับเป็นความพยายามที่ล้มเหลว
                $d->update([
                    'status' => 'pending', 'attempts' => max(0, $d->attempts - 1),
                    'next_retry_at' => now()->addSeconds(60), 'locked_until' => null,
                    'last_error' => 'player_offline',
                ]);
            } elseif ($d->attempts >= $max) {
                $d->update(['status' => 'failed', 'locked_until' => null, 'last_error' => $error]);
                $d->order()->update(['status' => 'delivery_failed']);
            } else {
                $d->update([
                    'status' => 'pending', 'locked_until' => null, 'last_error' => $error,
                    'next_retry_at' => now()->addSeconds(30 * (2 ** $d->attempts)),
                ]);
            }

            return $d->refresh();
        });
    }
}
