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
        Schema::create('request_histories', function (Blueprint $table) {
            $table->id();
            // Polymorphic relation to LetterRequest, BorrowingRequest, ActivityPermit, SignatureRequest, Proposal
            $table->morphs('trackable');
            $table->string('tracking_code')->index(); // Untuk quick search / lookup resi
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete(); // Aktor yang melakukan aksi (admin/pengaju)

            $table->string('action'); // e.g. "created", "status_changed", "file_uploaded", "revision_requested", "approved", "rejected", "completed"
            $table->string('previous_status')->nullable();
            $table->string('new_status')->nullable();
            $table->text('notes')->nullable(); // Catatan aksi / komentar timeline
            $table->json('payload')->nullable(); // Data tambahan jika ada (e.g. filename, nomor surat)

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('request_histories');
    }
};
