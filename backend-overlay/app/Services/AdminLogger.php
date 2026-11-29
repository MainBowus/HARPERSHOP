<?php

namespace App\Services;

use App\Models\AdminLog;
use Illuminate\Http\Request;

class AdminLogger
{
    public static function log(Request $request, string $action, array $details = []): void
    {
        AdminLog::create([
            'admin_id' => $request->user()->id,
            'action' => $action,
            'details' => $details,
            'ip' => $request->ip(),
            'created_at' => now(),
        ]);
    }
}
