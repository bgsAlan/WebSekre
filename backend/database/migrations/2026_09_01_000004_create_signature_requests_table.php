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
        Schema::create('signature_requests', function (Blueprint $table) {
            $table->id();
            $table->string('tracking_code')->unique(); // e.g. "REQ-TTD-20260901-0001"
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('division_id')->nullable()->constrained('divisions')->nullOnDelete();

            // Document Details
            $table->string('document_title'); // Perihal / Judul Dokumen (e.g. "Lembar Pengesahan Dies Natalis")
            $table->enum('document_type', [
                'lembar_pengesahan',
                'sertifikat',
                'mou_pks',
                'surat_keputusan',
                'lainnya'
            ])->default('lembar_pengesahan');

            // Signer Target
            $table->string('target_signer'); // e.g. "Ketua BEM", "Sekretaris Jenderal", "Bendahara Umum", "Pembina BEM"
            $table->text('notes')->nullable(); // Catatan permohonan / instruksi posisi TTD

            // Files
            $table->string('draft_file'); // Berkas draft dokumen yang perlu ditandatangani
            $table->string('signed_file')->nullable(); // Berkas final yang sudah ditandatangani & distempel

            // Status & Approval
            $table->enum('status', ['pending', 'in_review', 'signed', 'rejected'])->default('pending');
            $table->text('rejection_reason')->nullable();
            $table->text('admin_notes')->nullable();

            // Signer / Admin metadata
            $table->foreignId('signed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('signed_at')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('signature_requests');
    }
};
