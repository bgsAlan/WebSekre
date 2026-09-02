<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LetterCounter extends Model
{
    use HasFactory;

    protected $fillable = [
        'year',
        'last_sequence',
        'faculty_code',
        'organization_code',
        'padding_digits',
    ];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'last_sequence' => 'integer',
            'padding_digits' => 'integer',
        ];
    }
}
