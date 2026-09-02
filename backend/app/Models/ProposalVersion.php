<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProposalVersion extends Model
{
    use HasFactory;

    protected $fillable = [
        'proposal_id',
        'uploaded_by',
        'version',
        'file_path',
        'changelog_notes',
    ];

    protected function casts(): array
    {
        return [
            'version' => 'integer',
        ];
    }

    public function proposal()
    {
        return $this->belongsTo(Proposal::class);
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
