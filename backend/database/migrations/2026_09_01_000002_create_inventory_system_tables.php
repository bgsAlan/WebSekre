<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('inventory_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g. "Ruangan", "Elektronik & Sound", "Perlengkapan Acara", "Atribut & Bendera"
            $table->string('slug')->unique();
            $table->enum('type', ['room', 'item'])->default('item');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('inventories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('inventory_categories')->cascadeOnDelete();
            $table->string('name'); // e.g. "Ruang Sekretariat BEM", "Proyektor EPSON", "Wireless Mic Set"
            $table->string('code')->unique(); // e.g. "RNG-01", "PRJ-01", "MIC-01"
            $table->enum('type', ['room', 'item'])->default('item');
            $table->text('description')->nullable();
            $table->integer('quantity_total')->default(1);
            $table->integer('quantity_available')->default(1);
            $table->string('location')->nullable(); // e.g. "Lemari Sarpras Sekre", "Gedung A"
            $table->enum('condition', ['good', 'fair', 'maintenance'])->default('good');
            $table->string('image')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('borrowing_requests', function (Blueprint $table) {
            $table->id();
            $table->string('tracking_code')->unique(); // e.g. "REQ-PINJAM-20260901-0001"
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('division_id')->nullable()->constrained('divisions')->nullOnDelete();

            // Event & Purpose
            $table->string('event_name'); // Nama Kegiatan
            $table->text('purpose'); // Tujuan / Keperluan Peminjaman
            $table->dateTime('borrow_date'); // Tanggal & Waktu Mulai Pinjam
            $table->dateTime('return_date'); // Estimasi Tanggal & Waktu Pengembalian
            $table->dateTime('actual_return_date')->nullable(); // Tanggal Aktual Pengembalian

            // Person in Charge
            $table->string('pic_name'); // Nama Penanggung Jawab
            $table->string('pic_phone'); // Nomor WA Penanggung Jawab
            $table->string('attachment_file')->nullable(); // Surat permohonan / lampiran jika ada

            // Status & Tracking
            $table->enum('status', [
                'pending',      // Menunggu persetujuan
                'approved',     // Disetujui (siap diambil / jadwal di-booking)
                'borrowed',     // Sedang dipinjam (sudah diserahterimakan)
                'returned',     // Sudah dikembalikan dan diperiksa
                'rejected',     // Ditolak
                'overdue'       // Terlambat dikembalikan
            ])->default('pending');

            $table->text('rejection_reason')->nullable();
            $table->text('admin_notes')->nullable();
            $table->text('return_condition_notes')->nullable(); // Catatan kondisi barang saat dikembalikan

            // Admin metadata
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('handover_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('handover_at')->nullable();
            $table->foreignId('returned_verified_by')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamps();
        });

        Schema::create('borrowing_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('borrowing_request_id')->constrained('borrowing_requests')->cascadeOnDelete();
            $table->foreignId('inventory_id')->constrained('inventories')->cascadeOnDelete();
            $table->integer('quantity')->default(1);
            $table->enum('return_condition', ['good', 'damaged', 'lost'])->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('borrowing_items');
        Schema::dropIfExists('borrowing_requests');
        Schema::dropIfExists('inventories');
        Schema::dropIfExists('inventory_categories');
    }
};
