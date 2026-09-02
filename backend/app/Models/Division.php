<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Division extends Model
{
    use HasFactory;

    protected $fillable = [
        'parent_id',
        'type',
        'name',
        'slug',
        'code',
        'description',
        'logo',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /**
     * Kementerian induk (jika ini adalah Dirjen)
     */
    public function parent()
    {
        return $this->belongsTo(Division::class, 'parent_id');
    }

    /**
     * Dirjen-dirjen di bawah kementerian ini
     */
    public function children()
    {
        return $this->hasMany(Division::class, 'parent_id');
    }

    /**
     * Semua users yang tergabung (baik di kementerian maupun dirjen-dirjennya)
     */
    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function letterRequests()
    {
        return $this->hasMany(LetterRequest::class);
    }

    public function borrowingRequests()
    {
        return $this->hasMany(BorrowingRequest::class);
    }

    public function activityPermits()
    {
        return $this->hasMany(ActivityPermit::class);
    }

    public function signatureRequests()
    {
        return $this->hasMany(SignatureRequest::class);
    }

    public function proposals()
    {
        return $this->hasMany(Proposal::class);
    }
}
