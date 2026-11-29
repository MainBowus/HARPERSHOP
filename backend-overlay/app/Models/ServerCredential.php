<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServerCredential extends Model
{
    protected $guarded = [];
    protected $hidden = ['secret'];
    protected $casts = ['secret' => 'encrypted', 'is_active' => 'boolean', 'last_seen_at' => 'datetime'];
}
