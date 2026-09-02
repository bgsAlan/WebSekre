<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BorrowingItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'borrowing_request_id',
        'inventory_id',
        'quantity',
        'return_condition',
        'notes',
    ];

    public function borrowingRequest()
    {
        return $this->belongsTo(BorrowingRequest::class);
    }

    public function inventory()
    {
        return $this->belongsTo(Inventory::class);
    }
}
