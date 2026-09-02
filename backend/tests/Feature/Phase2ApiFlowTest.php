<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use App\Models\User;
use App\Models\Division;
use App\Models\InventoryCategory;
use App\Models\Inventory;
use App\Models\BorrowingRequest;
use App\Models\ActivityPermit;
use App\Models\SignatureRequest;

class Phase2ApiFlowTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected $kementerian;
    protected $dirjen;
    protected $divisiUser;
    protected $sekreUser;
    protected $inventory;

    protected function setUp(): void
    {
        parent::setUp();

        // Create structure
        $this->kementerian = Division::create(['name' => 'Kementerian Sosial', 'slug' => 'kementerian-sosial', 'type' => 'kementerian']);
        $this->dirjen = Division::create(['name' => 'Dirjen Sosling', 'slug' => 'dirjen-sosling', 'type' => 'dirjen', 'parent_id' => $this->kementerian->id]);

        // Create Users
        $this->divisiUser = User::factory()->create([
            'role' => 'divisi',
            'division_id' => $this->dirjen->id,
        ]);

        $this->sekreUser = User::factory()->create([
            'role' => 'admin_sekre',
            'division_id' => $this->dirjen->id,
        ]);

        // Create Inventory
        $cat = InventoryCategory::create(['name' => 'Elektronik', 'slug' => 'elektronik', 'type' => 'item']);
        $this->inventory = Inventory::create([
            'category_id' => $cat->id,
            'name' => 'Proyektor',
            'code' => 'PRJ01',
            'type' => 'item',
            'quantity_total' => 2,
            'quantity_available' => 2,
            'is_active' => true,
        ]);
    }

    public function test_divisi_can_create_borrowing_request_with_items()
    {
        $response = $this->actingAs($this->divisiUser)->postJson('/api/borrowing-requests', [
            'event_name' => 'Penyuluhan Lingkungan',
            'purpose' => 'Presentasi Warga',
            'borrow_date' => now()->addDay()->format('Y-m-d H:i:s'),
            'return_date' => now()->addDays(2)->format('Y-m-d H:i:s'),
            'pic_name' => 'Budi Sosling',
            'pic_phone' => '0812345678',
            'items' => [
                [
                    'inventory_id' => $this->inventory->id,
                    'quantity' => 1
                ]
            ]
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['data' => ['tracking_code', 'status']]);

        $this->assertDatabaseHas('borrowing_requests', ['event_name' => 'Penyuluhan Lingkungan']);
        $this->assertDatabaseHas('borrowing_items', ['inventory_id' => $this->inventory->id, 'quantity' => 1]);
    }

    public function test_sekre_can_review_borrowing_request()
    {
        $req = BorrowingRequest::create([
            'tracking_code' => 'TEST-001',
            'user_id' => $this->divisiUser->id,
            'division_id' => $this->dirjen->id,
            'event_name' => 'Penyuluhan',
            'purpose' => 'Rapat',
            'borrow_date' => now()->addDay(),
            'return_date' => now()->addDays(2),
            'pic_name' => 'Budi',
            'pic_phone' => '08123',
            'status' => 'pending'
        ]);

        $response = $this->actingAs($this->sekreUser)->postJson("/api/borrowing-requests/{$req->id}/review", [
            'status' => 'approved',
            'admin_notes' => 'Silakan diambil di sekre'
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('borrowing_requests', ['id' => $req->id, 'status' => 'approved']);
    }

    public function test_divisi_can_create_activity_permit()
    {
        $response = $this->actingAs($this->divisiUser)->postJson('/api/activity-permits', [
            'activity_name' => 'Bakti Sosial',
            'description' => 'Kegiatan bakti sosial di desa binaan',
            'location' => 'Desa Makmur',
            'start_time' => now()->addDays(7)->format('Y-m-d H:i:s'),
            'end_time' => now()->addDays(8)->format('Y-m-d H:i:s'),
            'participants_count' => 50,
            'target_audience' => 'public',
            'pic_name' => 'Siti',
            'pic_nim' => 'V3422001',
            'pic_phone' => '08123456789'
        ]);

        $response->dump()->assertStatus(201);
        $this->assertDatabaseHas('activity_permits', ['activity_name' => 'Bakti Sosial', 'status' => 'pending']);
    }

    public function test_sekre_can_review_activity_permit()
    {
        $req = ActivityPermit::create([
            'tracking_code' => 'TEST-002',
            'user_id' => $this->divisiUser->id,
            'division_id' => $this->dirjen->id,
            'activity_name' => 'Rapat Kerja',
            'description' => 'Raker tahunan',
            'location' => 'Zoom',
            'start_time' => now()->addDays(1),
            'end_time' => now()->addDays(2),
            'participants_count' => 10,
            'target_audience' => 'internal',
            'pic_name' => 'John',
            'pic_nim' => 'V123',
            'pic_phone' => '08123',
            'status' => 'pending'
        ]);

        $response = $this->actingAs($this->sekreUser)->postJson("/api/activity-permits/{$req->id}/review", [
            'status' => 'approved',
            'admin_notes' => 'Diizinkan'
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('activity_permits', ['id' => $req->id, 'status' => 'approved']);
    }

    public function test_divisi_can_submit_signature_request_with_file()
    {
        Storage::fake('public');
        $file = UploadedFile::fake()->create('draft_pengesahan.pdf', 100, 'application/pdf');

        $response = $this->actingAs($this->divisiUser)->postJson('/api/signature-requests', [
            'document_title' => 'Lembar Pengesahan Proposal',
            'document_type' => 'lembar_pengesahan',
            'pic_name' => 'Siti',
            'pic_phone' => '08123456789',
            'target_signer' => 'Presiden BEM',
            'notes' => 'Ttd halaman 3',
            'draft_file' => $file
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('signature_requests', ['document_title' => 'Lembar Pengesahan Proposal']);
    }

    public function test_sekre_can_approve_and_upload_signed_file()
    {
        Storage::fake('public');

        $req = SignatureRequest::create([
            'tracking_code' => 'TEST-003',
            'user_id' => $this->divisiUser->id,
            'division_id' => $this->dirjen->id,
            'document_title' => 'Surat Undangan',
            'document_type' => 'lainnya',
            'target_signer' => 'Presiden BEM',
            'draft_file' => 'drafts/test.pdf',
            'status' => 'pending'
        ]);

        $signedFile = UploadedFile::fake()->create('signed_undangan.pdf', 150, 'application/pdf');

        $response = $this->actingAs($this->sekreUser)->postJson("/api/signature-requests/{$req->id}/review", [
            'status' => 'signed',
            'admin_notes' => 'Sudah ditandatangani',
            'signed_file' => $signedFile
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('signature_requests', [
            'id' => $req->id,
            'status' => 'signed'
        ]);

        $req->refresh();
        $this->assertNotNull($req->signed_file);
        Storage::disk('public')->assertExists($req->signed_file);
    }
}
