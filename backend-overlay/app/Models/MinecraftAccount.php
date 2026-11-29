<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MinecraftAccount extends Model
{
    protected $fillable = ['user_id', 'uuid', 'username', 'linked_at'];
    protected $casts = ['linked_at' => 'datetime'];
}
