<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Delivery extends Model
{
    protected $guarded = [];
    protected $casts = [
        'delivery_config' => 'array', 'next_retry_at' => 'datetime',
        'locked_until' => 'datetime', 'delivered_at' => 'datetime',
    ];

    public function order() { return $this->belongsTo(Order::class); }
}
