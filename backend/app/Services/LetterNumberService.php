<?php

namespace App\Services;

use App\Models\LetterCounter;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class LetterNumberService
{
    /**
     * Preview nomor surat berikutnya tanpa menambah counter.
     */
    public function peekNextNumber(?int $year = null): string
    {
        $year = $year ?? (int) date('Y');
        $counter = LetterCounter::firstOrCreate(
            ['year' => $year],
            [
                'last_sequence' => 0,
                'faculty_code' => 'SV',
                'organization_code' => 'BEM-SV',
                'padding_digits' => 3,
            ]
        );

        $nextSeq = $counter->last_sequence + 1;
        $padded = str_pad((string) $nextSeq, $counter->padding_digits, '0', STR_PAD_LEFT);

        return sprintf(
            '%s/%s/%s/%d',
            $padded,
            $counter->faculty_code,
            $counter->organization_code,
            $year
        );
    }

    /**
     * Generate nomor surat resmi baru secara atomic dengan multi-layer race condition protection:
     * 1. Application-level Atomic Lock (Cache::lock)
     * 2. Database-level Pessimistic Row Lock (SELECT ... FOR UPDATE)
     * 3. Database-level Unique Constraint
     *
     * @return array{sequence: int, reference_number: string}
     * @throws \Exception
     */
    public function generateNextNumber(
        ?int $year = null,
        ?string $facultyCode = null,
        ?string $orgCode = null
    ): array {
        $year = $year ?? (int) date('Y');
        $lockKey = "letter_number_generator_{$year}";

        // Layer 1: Application-level Distributed Lock (menunggu maks 10 detik jika ada proses lain)
        return Cache::lock($lockKey, 10)->block(5, function () use ($year, $facultyCode, $orgCode) {
            // Layer 2: Database Transaction dengan Pessimistic Row Locking & auto retry (3x)
            return DB::transaction(function () use ($year, $facultyCode, $orgCode) {
                // Pastikan row counter tahun tsb sudah ada
                LetterCounter::firstOrCreate(
                    ['year' => $year],
                    [
                        'last_sequence' => 0,
                        'faculty_code' => $facultyCode ?? 'SV',
                        'organization_code' => $orgCode ?? 'BEM-SV',
                        'padding_digits' => 3,
                    ]
                );

                /** @var LetterCounter $counter */
                // Kunci baris data di level database sehingga proses lain wajib antre
                $counter = LetterCounter::where('year', $year)
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($facultyCode) {
                    $counter->faculty_code = $facultyCode;
                }
                if ($orgCode) {
                    $counter->organization_code = $orgCode;
                }

                // Increment sequence secara atomic
                $counter->last_sequence += 1;
                $counter->save();

                $padded = str_pad((string) $counter->last_sequence, $counter->padding_digits, '0', STR_PAD_LEFT);
                $referenceNumber = sprintf(
                    '%s/%s/%s/%d',
                    $padded,
                    $counter->faculty_code,
                    $counter->organization_code,
                    $year
                );

                return [
                    'sequence' => $counter->last_sequence,
                    'reference_number' => $referenceNumber,
                ];
            }, 3);
        });
    }

    /**
     * Konfigurasi / sinkronisasi nomor urut jika diperlukan (misal ada surat offline).
     */
    public function setCounter(
        int $year,
        int $newSequence,
        ?string $facultyCode = null,
        ?string $orgCode = null
    ): LetterCounter {
        $lockKey = "letter_number_generator_{$year}";

        return Cache::lock($lockKey, 10)->block(5, function () use ($year, $newSequence, $facultyCode, $orgCode) {
            return DB::transaction(function () use ($year, $newSequence, $facultyCode, $orgCode) {
                $counter = LetterCounter::firstOrCreate(
                    ['year' => $year],
                    [
                        'last_sequence' => $newSequence,
                        'faculty_code' => $facultyCode ?? 'SV',
                        'organization_code' => $orgCode ?? 'BEM-SV',
                        'padding_digits' => 3,
                    ]
                );

                $counter->last_sequence = $newSequence;
                if ($facultyCode) {
                    $counter->faculty_code = $facultyCode;
                }
                if ($orgCode) {
                    $counter->organization_code = $orgCode;
                }
                $counter->save();

                return $counter;
            }, 3);
        });
    }
}
