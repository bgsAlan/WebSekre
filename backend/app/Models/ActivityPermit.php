<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActivityPermit extends Model
{
    use HasFactory;

    protected $fillable = [
        'tracking_code',
        'user_id',
        'division_id',
        'activity_name',
        'description',
        'location',
        'start_time',
        'end_time',
        'participants_count',
        'target_audience',
        'pic_name',
        'pic_nim',
        'pic_phone',
        'proposal_file',
        'rundown_file',
        'status',
        'permit_number',
        'signed_permit_file',
        'rejection_reason',
        'admin_notes',
        'approved_by',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'start_time' => 'datetime',
            'end_time' => 'datetime',
            'approved_at' => 'datetime',
            'participants_count' => 'integer',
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

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function histories()
    {
        return $this->morphMany(RequestHistory::class, 'trackable');
    }
}
