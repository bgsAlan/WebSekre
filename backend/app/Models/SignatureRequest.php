<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SignatureRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'tracking_code',
        'user_id',
        'division_id',
        'document_title',
        'document_type',
        'pic_name',
        'pic_phone',
        'target_signer',
        'notes',
        'draft_file',
        'signed_file',
        'status',
        'rejection_reason',
        'admin_notes',
        'signed_by',
        'signed_at',
    ];

    protected function casts(): array
    {
        return [
            'signed_at' => 'datetime',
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

    public function signer()
    {
        return $this->belongsTo(User::class, 'signed_by');
    }

    public function histories()
    {
        return $this->morphMany(RequestHistory::class, 'trackable');
    }
}

