<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\InventoryCategory;
use App\Models\Inventory;

class InventorySeeder extends Seeder
{
    public function run()
    {
        $ruang = InventoryCategory::create(['name' => 'Ruangan', 'slug' => 'ruangan', 'type' => 'room']);
        $barang = InventoryCategory::create(['name' => 'Barang Elektronik', 'slug' => 'barang-elektronik', 'type' => 'item']);

        Inventory::create([
            'category_id' => $ruang->id,
            'name' => 'Ruang Rapat Utama Sekre BEM SV',
            'code' => 'R-001',
            'type' => 'room',
            'quantity_total' => 1,
            'quantity_available' => 1,
        ]);

        Inventory::create([
            'category_id' => $barang->id,
            'name' => 'Proyektor Epson EB-X51',
            'code' => 'P-001',
            'type' => 'item',
            'quantity_total' => 2,
            'quantity_available' => 2,
        ]);

        Inventory::create([
            'category_id' => $barang->id,
            'name' => 'Sound System / Toa Wireless',
            'code' => 'S-001',
            'type' => 'item',
            'quantity_total' => 1,
            'quantity_available' => 1,
        ]);
    }
}
