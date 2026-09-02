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
        Schema::create('activity_permits', function (Blueprint $table) {
            $table->id();
            $table->string('tracking_code')->unique(); // e.g. "REQ-SIK-20260901-0001"
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('division_id')->nullable()->constrained('divisions')->nullOnDelete();

            // Activity Details
            $table->string('activity_name'); // Nama Program Kerja / Kegiatan
            $table->text('description')->nullable(); // Deskripsi singkat kegiatan
            $table->string('location'); // Tempat / Lokasi Kegiatan
            $table->dateTime('start_time'); // Waktu Mulai
            $table->dateTime('end_time'); // Waktu Selesai
            $table->integer('participants_count')->nullable(); // Estimasi Jumlah Peserta
            $table->enum('target_audience', ['internal', 'external', 'public'])->default('internal');

            // Committee / PIC info
            $table->string('pic_name'); // Ketua Pelaksana / Penanggung Jawab
            $table->string('pic_nim');
            $table->string('pic_phone');

            // Documents
            $table->string('proposal_file')->nullable(); // Berkas proposal kegiatan (PDF)
            $table->string('rundown_file')->nullable(); // Berkas rundown / matriks kegiatan

            // Verification & SIK Issuance
            $table->enum('status', ['pending', 'in_review', 'approved', 'rejected'])->default('pending');
            $table->string('permit_number')->nullable(); // Nomor resmi SIK yang diterbitkan
            $table->string('signed_permit_file')->nullable(); // Berkas SIK resmi yang sudah berstempel/ditandatangani
            $table->text('rejection_reason')->nullable();
            $table->text('admin_notes')->nullable();

            // Admin metadata
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activity_permits');
    }
};
