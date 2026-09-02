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
        Schema::create('proposals', function (Blueprint $table) {
            $table->id();
            $table->string('tracking_code')->unique(); // e.g. "REQ-PROP-20260901-0001"
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('division_id')->nullable()->constrained('divisions')->nullOnDelete();

            // Proposal details
            $table->string('title'); // Judul Proposal / LPJ
            $table->enum('type', ['proposal', 'lpj'])->default('proposal');
            $table->text('description')->nullable();
            $table->decimal('target_funds', 15, 2)->nullable(); // Estimasi Anggaran Dana (Rp)

            // Versioning & Files
            $table->integer('current_version')->default(1);
            $table->string('latest_file'); // Berkas proposal versi terbaru (PDF/DOCX)

            // Status & Approval
            $table->enum('status', [
                'pending',          // Baru diajukan
                'under_review',     // Sedang ditinjau admin sekre
                'needs_revision',   // Ada catatan revisi yang harus diperbaiki divisi
                'approved',         // Disetujui (siap lanjut / disahkan)
                'rejected'          // Ditolak
            ])->default('pending');

            $table->string('final_approved_file')->nullable(); // File proposal final berstempel / lembar pengesahan
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();

            $table->timestamps();
        });

        // Review notes & version history
        Schema::create('proposal_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proposal_id')->constrained('proposals')->cascadeOnDelete();
            $table->foreignId('reviewer_id')->constrained('users')->cascadeOnDelete(); // Admin sekre yang me-review
            $table->integer('version')->default(1);
            $table->enum('review_type', ['general', 'administrative', 'budget', 'rundown'])->default('general');
            $table->text('notes'); // Catatan / masukan revisi
            $table->string('annotated_file')->nullable(); // Berkas lampiran dengan coretan/catatan admin
            $table->enum('verdict', ['needs_revision', 'approved', 'rejected'])->default('needs_revision');
            $table->timestamps();
        });

        // Submission file history per version
        Schema::create('proposal_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proposal_id')->constrained('proposals')->cascadeOnDelete();
            $table->foreignId('uploaded_by')->constrained('users')->cascadeOnDelete();
            $table->integer('version');
            $table->string('file_path');
            $table->text('changelog_notes')->nullable(); // Catatan apa saja yang diubah oleh pengaju
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('proposal_versions');
        Schema::dropIfExists('proposal_reviews');
        Schema::dropIfExists('proposals');
    }
};
