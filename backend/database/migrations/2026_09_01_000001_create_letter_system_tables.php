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
        Schema::create('letter_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g. "Surat Tugas", "Surat Pengantar", "Surat Undangan", "Surat Keterangan", "Surat Dispensasi"
            $table->string('code')->unique(); // ST, SP, UND, SK, DISP
            $table->text('description')->nullable();
            $table->string('template_file')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('letter_requests', function (Blueprint $table) {
            $table->id();
            $table->string('tracking_code')->unique(); // e.g. "REQ-SRT-20260901-0001"
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('division_id')->nullable()->constrained('divisions')->nullOnDelete();
            $table->foreignId('letter_category_id')->constrained('letter_categories')->restrictOnDelete();

            // Letter Details
            $table->string('letter_title'); // Perihal Surat
            $table->string('recipient'); // Pihak/Tujuan yang dituju
            $table->string('event_name')->nullable(); // Nama Kegiatan/Acara
            $table->date('event_date_start')->nullable();
            $table->date('event_date_end')->nullable();
            $table->text('description')->nullable(); // Isi pokok / keperluan

            // Dynamic delegasi / nama-nama anggota jika surat tugas / dispensasi
            $table->json('delegation_data')->nullable(); // [{"name": "...", "nim": "...", "role": "..."}]
            $table->string('attachment_file')->nullable(); // File lampiran pendukung dari divisi

            // Processing & Status
            $table->enum('status', ['pending', 'in_review', 'approved', 'completed', 'rejected'])->default('pending');
            $table->integer('sequence_number')->nullable(); // Nomor urut surat (counter)
            $table->string('reference_number')->nullable()->unique(); // Format: {counter}/{kodeFakultas}/{kodeOrmawa}/{tahun} e.g. "001/SV/BEM-SV/2026"
            $table->string('signed_file')->nullable(); // File PDF surat resmi hasil scan/e-sign
            $table->text('admin_notes')->nullable(); // Catatan admin sekre / alasan penolakan

            // Verification metadata
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('completed_at')->nullable();

            $table->timestamps();
        });

        // Counter untuk penomoran surat otomatis per tahun
        Schema::create('letter_counters', function (Blueprint $table) {
            $table->id();
            $table->integer('year')->unique(); // e.g. 2026
            $table->integer('last_sequence')->default(0); // Counter terakhir
            $table->string('faculty_code')->default('SV'); // Kode Fakultas (e.g. "SV")
            $table->string('organization_code')->default('BEM-SV'); // Kode Ormawa (e.g. "BEM-SV")
            $table->integer('padding_digits')->default(3); // 3 digit: 001, 002, dst.
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('letter_counters');
        Schema::dropIfExists('letter_requests');
        Schema::dropIfExists('letter_categories');
    }
};
