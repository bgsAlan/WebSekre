<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BorrowingRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'tracking_code',
        'user_id',
        'division_id',
        'event_name',
        'purpose',
        'borrow_date',
        'return_date',
        'actual_return_date',
        'pic_name',
        'pic_phone',
        'attachment_file',
        'status',
        'rejection_reason',
        'admin_notes',
        'return_condition_notes',
        'approved_by',
        'approved_at',
        'handover_by',
        'handover_at',
        'returned_verified_by',
    ];

    protected function casts(): array
    {
        return [
            'borrow_date' => 'datetime',
            'return_date' => 'datetime',
            'actual_return_date' => 'datetime',
            'approved_at' => 'datetime',
            'handover_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function division()
    {
        return $this->belongsTo(Division::class);
    }

    public function items()
    {
        return $this->hasMany(BorrowingItem::class);
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function handoverUser()
    {
        return $this->belongsTo(User::class, 'handover_by');
    }

    public function returnVerifier()
    {
        return $this->belongsTo(User::class, 'returned_verified_by');
    }

    public function histories()
    {
        return $this->morphMany(RequestHistory::class, 'trackable');
    }
}
