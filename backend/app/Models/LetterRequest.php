<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LetterRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'tracking_code',
        'user_id',
        'division_id',
        'letter_category_id',
        'letter_title',
        'recipient',
        'sender_name',
        'sender_phone',
        'event_name',
        'event_date_start',
        'event_date_end',
        'description',
        'delegation_data',
        'attachment_file',
        'status',
        'sequence_number',
        'reference_number',
        'signed_file',
        'admin_notes',
        'approved_by',
        'approved_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'delegation_data' => 'array',
            'sequence_number' => 'integer',
            'event_date_start' => 'date',
            'event_date_end' => 'date',
            'approved_at' => 'datetime',
            'completed_at' => 'datetime',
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

    public function category()
    {
        return $this->belongsTo(LetterCategory::class, 'letter_category_id');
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
