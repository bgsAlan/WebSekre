<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Inventory extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'name',
        'code',
        'type',
        'description',
        'quantity_total',
        'quantity_available',
        'location',
        'condition',
        'image',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'quantity_total' => 'integer',
            'quantity_available' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function category()
    {
        return $this->belongsTo(InventoryCategory::class, 'category_id');
    }

    public function borrowingItems()
    {
        return $this->hasMany(BorrowingItem::class);
    }
}
