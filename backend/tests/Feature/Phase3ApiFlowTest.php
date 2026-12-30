<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Division;
use App\Models\Inventory;
use App\Models\InventoryCategory;
use Illuminate\Foundation\Testing\RefreshDatabase;

class Phase3ApiFlowTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminSekre;
    protected User $divisiUser;
    protected User $superAdmin;
    protected Division $division;

    protected function setUp(): void
    {
        parent::setUp();

        $this->division = Division::create(['name' => 'Kementerian Kominfo', 'slug' => 'kominfo', 'code' => 'KOMINFO']);

        $this->adminSekre = User::create([
            'name' => 'Admin Sekre Kominfo',
            'email' => 'sekre@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin_sekre',
            'division_id' => $this->division->id,
            'is_active' => true,
        ]);

        $this->divisiUser = User::create([
            'name' => 'Staff Kominfo',
            'email' => 'staff@test.com',
            'password' => bcrypt('password'),
            'role' => 'divisi',
            'division_id' => $this->division->id,
            'is_active' => true,
        ]);

        $this->superAdmin = User::create([
            'name' => 'Superadmin',
            'email' => 'superadmin@test.com',
            'password' => bcrypt('password'),
            'role' => 'superadmin',
            'division_id' => null,
            'is_active' => true,
        ]);
    }

    public function test_can_fetch_inventory_master_data()
    {
        $category = InventoryCategory::create(['name' => 'Ruangan', 'slug' => 'ruangan', 'type' => 'room']);
        Inventory::create([
            'category_id' => $category->id,
            'name' => 'Ruang Rapat',
            'code' => 'R-01',
            'type' => 'room',
            'quantity_total' => 1,
            'quantity_available' => 1,
        ]);

        $response = $this->actingAs($this->divisiUser)->getJson('/api/inventory');

        $response->assertStatus(200)
            ->assertJsonPath('data.0.name', 'Ruang Rapat');
    }

    public function test_can_fetch_dashboard_stats()
    {
        $response = $this->actingAs($this->adminSekre)->getJson('/api/dashboard/stats');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'stats' => [
                    'surat',
                    'proposal',
                    'peminjaman',
                    'sik',
                    'ttd'
                ],
                'recent_activities'
            ]);
    }
}
