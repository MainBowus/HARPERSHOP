<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $guarded = [];
    protected $casts = ['delivery_config' => 'array', 'is_active' => 'boolean', 'price' => 'integer'];
}
