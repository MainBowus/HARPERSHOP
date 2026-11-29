<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $guarded = [];
    protected $casts = ['expires_at' => 'datetime', 'paid_at' => 'datetime', 'amount' => 'integer'];

    public function user() { return $this->belongsTo(User::class); }
}
