<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Proposal extends Model
{
    use HasFactory;

    protected $fillable = [
        'tracking_code',
        'user_id',
        'division_id',
        'title',
        'type',
        'pic_name',
        'pic_phone',
        'description',
        'target_funds',
        'current_version',
        'latest_file',
        'status',
        'final_approved_file',
        'approved_by',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'target_funds' => 'decimal:2',
            'current_version' => 'integer',
            'approved_at' => 'datetime',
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

    public function reviews()
    {
        return $this->hasMany(ProposalReview::class)->latest();
    }

    public function versions()
    {
        return $this->hasMany(ProposalVersion::class)->orderBy('version', 'desc');
    }

    public function histories()
    {
        return $this->morphMany(RequestHistory::class, 'trackable');
    }
}
