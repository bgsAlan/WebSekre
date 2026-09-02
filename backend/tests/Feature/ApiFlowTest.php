<?php

namespace Tests\Feature;

use App\Models\Division;
use App\Models\LetterCategory;
use App\Models\LetterCounter;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ApiFlowTest extends TestCase
{
    use RefreshDatabase;

    private Division $division;
    private LetterCategory $category;
    private User $adminSekre;
    private User $divisiUser;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');

        $this->division = Division::create([
            'name' => 'Departemen Kominfo',
            'slug' => 'kominfo',
            'code' => 'KOMINFO',
        ]);

        $this->category = LetterCategory::create([
            'name' => 'Surat Tugas',
            'code' => 'ST',
        ]);

        LetterCounter::create([
            'year' => (int) date('Y'),
            'last_sequence' => 0,
            'faculty_code' => 'SV',
            'organization_code' => 'BEM-SV',
            'padding_digits' => 3,
        ]);

        $this->adminSekre = User::create([
            'name' => 'Sekre Kominfo',
            'email' => 'sekre.kominfo@test.com',
            'password' => 'password',
            'role' => 'admin_sekre',
            'division_id' => $this->division->id,
            'is_active' => true,
        ]);

        $this->divisiUser = User::create([
            'name' => 'Anggota Kominfo',
            'email' => 'anggota.kominfo@test.com',
            'password' => 'password',
            'role' => 'divisi',
            'division_id' => $this->division->id,
            'is_active' => true,
        ]);
    }

    // ========================
    // AUTH TESTS
    // ========================

    public function test_user_can_login_and_get_token(): void
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => 'anggota.kominfo@test.com',
            'password' => 'password',
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'message',
                'data' => ['user' => ['id', 'name', 'email', 'role', 'division'], 'token'],
            ]);
    }

    public function test_login_with_wrong_password_returns_401(): void
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => 'anggota.kominfo@test.com',
            'password' => 'salahpassword',
        ]);

        $response->assertStatus(401);
    }

    public function test_authenticated_user_can_get_profile(): void
    {
        $response = $this->actingAs($this->divisiUser)
            ->getJson('/api/auth/me');

        $response->assertStatus(200)
            ->assertJsonPath('data.email', 'anggota.kominfo@test.com');
    }

    // ========================
    // LETTER REQUEST FLOW
    // ========================

    public function test_divisi_can_create_letter_request_with_recipient(): void
    {
        $response = $this->actingAs($this->divisiUser)
            ->postJson('/api/letter-requests', [
                'letter_category_id' => $this->category->id,
                'letter_title' => 'Permohonan Surat Tugas Liputan',
                'recipient' => 'Dekan Sekolah Vokasi',
                'sender_name' => 'Budi',
                'sender_phone' => '08123456789',
                'event_name' => 'Dies Natalis',
                'event_date_start' => now()->addDays(5)->toDateString(),
                'description' => 'Penugasan anggota divisi Kominfo',
                'delegation_data' => [
                    ['name' => 'Fulan', 'nim' => 'V342201'],
                ],
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.recipient', 'Dekan Sekolah Vokasi')
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonStructure(['data' => ['tracking_code', 'letter_title', 'recipient']]);
    }

    public function test_letter_request_requires_recipient(): void
    {
        $response = $this->actingAs($this->divisiUser)
            ->postJson('/api/letter-requests', [
                'letter_category_id' => $this->category->id,
                'letter_title' => 'Surat Tanpa Penerima',
                // recipient intentionally missing
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['recipient']);
    }

    public function test_sekre_can_review_and_approve_letter_with_auto_number(): void
    {
        // Divisi create letter request
        $createRes = $this->actingAs($this->divisiUser)
            ->postJson('/api/letter-requests', [
                'letter_category_id' => $this->category->id,
                'letter_title' => 'Surat Tugas Peliputan',
                'recipient' => 'Dekan SV',
                'sender_name' => 'Budi',
                'sender_phone' => '08123456789',
            ]);

        $letterRequestId = $createRes->json('data.id');

        // Sekre approves → should auto-generate reference number
        $reviewRes = $this->actingAs($this->adminSekre)
            ->postJson("/api/letter-requests/{$letterRequestId}/review", [
                'status' => 'approved',
                'admin_notes' => 'Disetujui, silakan ambil di sekretariat.',
            ]);

        $year = date('Y');
        $reviewRes->assertStatus(200)
            ->assertJsonPath('data.status', 'approved')
            ->assertJsonPath('data.reference_number', "001/SV/BEM-SV/{$year}")
            ->assertJsonPath('data.sequence_number', 1);
    }

    public function test_sekre_cannot_review_other_division_letter(): void
    {
        $otherDiv = Division::create(['name' => 'PSDM', 'slug' => 'psdm', 'code' => 'PSDM']);
        $otherDivUser = User::create([
            'name' => 'Anggota PSDM',
            'email' => 'psdm@test.com',
            'password' => 'password',
            'role' => 'divisi',
            'division_id' => $otherDiv->id,
            'is_active' => true,
        ]);

        $createRes = $this->actingAs($otherDivUser)
            ->postJson('/api/letter-requests', [
                'letter_category_id' => $this->category->id,
                'letter_title' => 'Surat dari PSDM',
                'recipient' => 'Wakil Dekan',
                'sender_name' => 'Fulan',
                'sender_phone' => '08123456789',
            ]);

        $letterRequestId = $createRes->json('data.id');

        // Sekre Kominfo tries to review PSDM letter → 403
        $reviewRes = $this->actingAs($this->adminSekre)
            ->postJson("/api/letter-requests/{$letterRequestId}/review", [
                'status' => 'approved',
            ]);

        $reviewRes->assertStatus(403);
    }

    // ========================
    // PROPOSAL FLOW
    // ========================

    public function test_divisi_can_submit_proposal_with_file(): void
    {
        $file = UploadedFile::fake()->create('proposal_lkmm.pdf', 500, 'application/pdf');

        $response = $this->actingAs($this->divisiUser)
            ->postJson('/api/proposals', [
                'title' => 'Proposal LKMM-TD 2026',
                'type' => 'proposal',
                'pic_name' => 'Andi',
                'pic_phone' => '08123456789',
                'description' => 'Pelatihan kepemimpinan',
                'target_funds' => 15000000,
                'proposal_file' => $file,
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.title', 'Proposal LKMM-TD 2026')
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.current_version', 1);
    }

    public function test_sekre_can_request_revision_and_divisi_resubmits(): void
    {
        // 1. Divisi submit proposal
        $file = UploadedFile::fake()->create('proposal_v1.pdf', 500, 'application/pdf');
        $createRes = $this->actingAs($this->divisiUser)
            ->postJson('/api/proposals', [
                'title' => 'Proposal Event Vokasi',
                'type' => 'proposal',
                'pic_name' => 'Andi',
                'pic_phone' => '08123456789',
                'proposal_file' => $file,
            ]);

        $proposalId = $createRes->json('data.id');

        // 2. Sekre reviews → needs_revision
        $reviewRes = $this->actingAs($this->adminSekre)
            ->postJson("/api/proposals/{$proposalId}/review", [
                'review_type' => 'budget',
                'notes' => 'RAB konsumsi melebihi pagu, harap revisi.',
                'verdict' => 'needs_revision',
            ]);

        $reviewRes->assertStatus(200)
            ->assertJsonPath('data.status', 'needs_revision');

        // 3. Divisi submits revision
        $fileV2 = UploadedFile::fake()->create('proposal_v2.pdf', 600, 'application/pdf');
        $revisionRes = $this->actingAs($this->divisiUser)
            ->postJson("/api/proposals/{$proposalId}/revision", [
                'proposal_file' => $fileV2,
                'changelog_notes' => 'Revisi RAB konsumsi sesuai pagu dekanat',
            ]);

        $revisionRes->assertStatus(200)
            ->assertJsonPath('data.current_version', 2)
            ->assertJsonPath('data.status', 'pending');

        // 4. Sekre approves revision
        $approveRes = $this->actingAs($this->adminSekre)
            ->postJson("/api/proposals/{$proposalId}/review", [
                'review_type' => 'general',
                'notes' => 'Proposal sudah sesuai. Disetujui.',
                'verdict' => 'approved',
            ]);

        $approveRes->assertStatus(200)
            ->assertJsonPath('data.status', 'approved')
            ->assertJsonStructure(['data' => ['approved_by', 'approved_at']]);
    }

    public function test_divisi_cannot_submit_revision_when_not_needs_revision(): void
    {
        $file = UploadedFile::fake()->create('proposal.pdf', 500, 'application/pdf');
        $createRes = $this->actingAs($this->divisiUser)
            ->postJson('/api/proposals', [
                'title' => 'Proposal Test',
                'type' => 'proposal',
                'pic_name' => 'Andi',
                'pic_phone' => '08123456789',
                'proposal_file' => $file,
            ]);

        $proposalId = $createRes->json('data.id');

        // Try to revise when status is still 'pending' → should fail
        $fileV2 = UploadedFile::fake()->create('v2.pdf', 500, 'application/pdf');
        $response = $this->actingAs($this->divisiUser)
            ->postJson("/api/proposals/{$proposalId}/revision", [
                'proposal_file' => $fileV2,
            ]);

        $response->assertStatus(422);
    }

    public function test_role_middleware_blocks_sekre_from_creating_letter(): void
    {
        $response = $this->actingAs($this->adminSekre)
            ->postJson('/api/letter-requests', [
                'letter_category_id' => $this->category->id,
                'letter_title' => 'Sekre coba buat surat',
                'recipient' => 'Dekan',
            ]);

        $response->assertStatus(403);
    }
}
