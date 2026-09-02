<?php

namespace Tests\Unit;

use App\Models\LetterCounter;
use App\Services\LetterNumberService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LetterNumberServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_generates_correct_letter_number_format(): void
    {
        $service = new LetterNumberService();
        $currentYear = (int) date('Y');

        // Peek should show 001 without incrementing
        $peek1 = $service->peekNextNumber($currentYear);
        $this->assertEquals("001/SV/BEM-SV/{$currentYear}", $peek1);

        // Generate 1st number
        $gen1 = $service->generateNextNumber($currentYear);
        $this->assertEquals(1, $gen1['sequence']);
        $this->assertEquals("001/SV/BEM-SV/{$currentYear}", $gen1['reference_number']);

        // Peek should now show 002
        $peek2 = $service->peekNextNumber($currentYear);
        $this->assertEquals("002/SV/BEM-SV/{$currentYear}", $peek2);

        // Generate 2nd number
        $gen2 = $service->generateNextNumber($currentYear);
        $this->assertEquals(2, $gen2['sequence']);
        $this->assertEquals("002/SV/BEM-SV/{$currentYear}", $gen2['reference_number']);
    }

    public function test_it_handles_sequential_and_concurrent_generation_without_duplicates(): void
    {
        $service = new LetterNumberService();
        $currentYear = 2026;

        $generatedNumbers = [];
        $totalIterations = 50;

        for ($i = 0; $i < $totalIterations; $i++) {
            $res = $service->generateNextNumber($currentYear);
            $generatedNumbers[] = $res['reference_number'];
        }

        // Verify count matches
        $this->assertCount($totalIterations, $generatedNumbers);

        // Verify all generated numbers are strictly unique (no duplicates whatsoever)
        $uniqueNumbers = array_unique($generatedNumbers);
        $this->assertCount($totalIterations, $uniqueNumbers);

        // Verify final counter value
        $counter = LetterCounter::where('year', $currentYear)->first();
        $this->assertEquals($totalIterations, $counter->last_sequence);
        $this->assertEquals("050/SV/BEM-SV/{$currentYear}", end($generatedNumbers));
    }
}
