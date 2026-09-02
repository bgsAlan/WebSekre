<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Proposal\ReviewProposalRequest;
use App\Http\Requests\Proposal\StoreProposalRequest;
use App\Models\Proposal;
use App\Models\ProposalReview;
use App\Models\ProposalVersion;
use App\Models\RequestHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ProposalController extends Controller
{
    /**
     * Display a listing of proposals and LPJs.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Proposal::query()->with(['user', 'division', 'reviews.reviewer', 'approver']);

        // Scoping by user role / division
        if (in_array($user->role, ['divisi', 'admin_sekre'])) {
            $query->where('division_id', $user->division_id);
        }

        // Support ?status= filter
        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        // Support ?type= filter (proposal/lpj)
        if ($request->filled('type')) {
            $query->where('type', $request->query('type'));
        }

        // Support search query
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('tracking_code', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%");
            });
        }

        $perPage = (int) $request->query('per_page', 15);
        $proposals = $query->latest()->paginate($perPage);

        return response()->json($proposals, 200);
    }

    /**
     * Submit a new proposal / LPJ.
     */
    public function store(StoreProposalRequest $request): JsonResponse
    {
        $user = $request->user();

        // Generate unique tracking code
        do {
            $trackingCode = 'REQ-PROP-' . date('Ymd') . '-' . str_pad((string) random_int(1, 9999), 4, '0', STR_PAD_LEFT);
        } while (Proposal::where('tracking_code', $trackingCode)->exists());

        // File upload for proposal_file
        $filePath = $request->file('proposal_file')->store('proposals', 'public');

        $proposal = DB::transaction(function () use ($request, $user, $trackingCode, $filePath) {
            $created = Proposal::create([
                'tracking_code' => $trackingCode,
                'user_id' => $user->id,
                'division_id' => $user->division_id,
                'title' => $request->input('title'),
                'type' => $request->input('type', 'proposal'),
                'description' => $request->input('description'),
                'target_funds' => $request->input('target_funds'),
                'current_version' => 1,
                'latest_file' => $filePath,
                'status' => 'pending',
            ]);

            // Create first version record
            $created->versions()->create([
                'uploaded_by' => $user->id,
                'version' => 1,
                'file_path' => $filePath,
                'changelog_notes' => 'Pengajuan awal dokumen.',
            ]);

            // Create request history entry
            $created->histories()->create([
                'tracking_code' => $trackingCode,
                'user_id' => $user->id,
                'action' => 'created',
                'previous_status' => null,
                'new_status' => 'pending',
                'notes' => 'Proposal / LPJ berhasil diajukan untuk ditinjau.',
                'payload' => [
                    'title' => $created->title,
                    'type' => $created->type,
                    'version' => 1,
                    'file_path' => $filePath,
                ],
            ]);

            return $created;
        });

        $proposal->load(['user', 'division', 'reviews.reviewer', 'versions.uploader', 'histories.user', 'approver']);

        return response()->json([
            'message' => 'Proposal / LPJ berhasil diajukan.',
            'data' => $proposal,
        ], 201);
    }

    /**
     * Display the specified proposal.
     */
    public function show(Proposal $proposal): JsonResponse
    {
        $user = request()->user();

        // Authorization: User must belong to same division or be superadmin/pimpinan
        if (!in_array($user->role, ['superadmin', 'pimpinan']) && $user->division_id !== $proposal->division_id) {
            return response()->json([
                'message' => 'Unauthorized. Anda tidak memiliki akses ke proposal ini.',
            ], 403);
        }

        $proposal->load(['user', 'division', 'reviews.reviewer', 'versions.uploader', 'histories.user', 'approver']);

        return response()->json([
            'data' => $proposal,
        ], 200);
    }

    /**
     * Review, approve, or request revision for the proposal.
     */
    public function review(ReviewProposalRequest $request, Proposal $proposal): JsonResponse
    {
        $user = $request->user();

        // Authorization: admin_sekre of the same division OR superadmin
        $isAuthorized = ($user->role === 'superadmin') ||
            ($user->role === 'admin_sekre' && $user->division_id === $proposal->division_id);

        if (!$isAuthorized) {
            return response()->json([
                'message' => 'Unauthorized. Hanya sekretaris divisi terkait atau superadmin yang dapat meninjau proposal ini.',
            ], 403);
        }

        $annotatedFilePath = null;
        if ($request->hasFile('annotated_file')) {
            $annotatedFilePath = $request->file('annotated_file')->store('proposal-reviews', 'public');
        }

        $verdict = $request->input('verdict');
        $previousStatus = $proposal->status;

        $proposal = DB::transaction(function () use ($request, $proposal, $user, $verdict, $previousStatus, $annotatedFilePath) {
            // Create review record
            $review = ProposalReview::create([
                'proposal_id' => $proposal->id,
                'reviewer_id' => $user->id,
                'version' => $proposal->current_version,
                'review_type' => $request->input('review_type'),
                'notes' => $request->input('notes'),
                'annotated_file' => $annotatedFilePath,
                'verdict' => $verdict,
            ]);

            // Update proposal status based on verdict
            $proposal->status = $verdict;
            if ($verdict === 'approved') {
                $proposal->approved_by = $user->id;
                $proposal->approved_at = now();
            }
            $proposal->save();

            // Create RequestHistory entry
            $proposal->histories()->create([
                'tracking_code' => $proposal->tracking_code,
                'user_id' => $user->id,
                'action' => $verdict,
                'previous_status' => $previousStatus,
                'new_status' => $proposal->status,
                'notes' => "Hasil review ({$verdict}): " . $request->input('notes'),
                'payload' => [
                    'review_id' => $review->id,
                    'review_type' => $review->review_type,
                    'verdict' => $verdict,
                    'version' => $proposal->current_version,
                    'annotated_file' => $annotatedFilePath,
                ],
            ]);

            return $proposal;
        });

        $proposal->load(['user', 'division', 'reviews.reviewer', 'versions.uploader', 'histories.user', 'approver']);

        return response()->json([
            'message' => "Review proposal berhasil disimpan dengan status {$verdict}.",
            'data' => $proposal,
        ], 200);
    }

    /**
     * Submit a revised version of the proposal.
     */
    public function submitRevision(Request $request, Proposal $proposal): JsonResponse
    {
        $user = $request->user();

        // Authorization: must belong to the same division OR superadmin
        if (!in_array($user->role, ['superadmin']) && $user->division_id !== $proposal->division_id) {
            return response()->json([
                'message' => 'Unauthorized. Hanya anggota divisi terkait yang dapat mengunggah revisi proposal.',
            ], 403);
        }

        // Proposal must be in 'needs_revision' status
        if ($proposal->status !== 'needs_revision') {
            return response()->json([
                'message' => 'Revisi hanya dapat diajukan jika status proposal adalah needs_revision.',
            ], 422);
        }

        $validator = Validator::make($request->all(), [
            'proposal_file' => ['required', 'file', 'mimes:pdf,doc,docx', 'max:20480'],
            'changelog_notes' => ['nullable', 'string'],
        ], [
            'proposal_file.required' => 'File revisi proposal wajib diunggah.',
            'proposal_file.mimes' => 'Format file revisi proposal harus berupa PDF, DOC, atau DOCX.',
            'proposal_file.max' => 'Ukuran file revisi proposal maksimal 20MB.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'The given data was invalid.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $filePath = $request->file('proposal_file')->store('proposals', 'public');
        $newVersion = $proposal->current_version + 1;
        $changelogNotes = $request->input('changelog_notes');

        $proposal = DB::transaction(function () use ($proposal, $user, $newVersion, $filePath, $changelogNotes) {
            $previousStatus = $proposal->status;

            // Increment version, update file, and set status back to pending
            $proposal->current_version = $newVersion;
            $proposal->latest_file = $filePath;
            $proposal->status = 'pending';
            $proposal->save();

            // Create new version record
            $proposal->versions()->create([
                'uploaded_by' => $user->id,
                'version' => $newVersion,
                'file_path' => $filePath,
                'changelog_notes' => $changelogNotes,
            ]);

            // Create RequestHistory entry
            $proposal->histories()->create([
                'tracking_code' => $proposal->tracking_code,
                'user_id' => $user->id,
                'action' => 'revision_submitted',
                'previous_status' => $previousStatus,
                'new_status' => 'pending',
                'notes' => $changelogNotes ?? "Mengajukan revisi proposal versi {$newVersion}.",
                'payload' => [
                    'version' => $newVersion,
                    'file_path' => $filePath,
                    'changelog_notes' => $changelogNotes,
                ],
            ]);

            return $proposal;
        });

        $proposal->load(['user', 'division', 'reviews.reviewer', 'versions.uploader', 'histories.user', 'approver']);

        return response()->json([
            'message' => "Revisi proposal versi {$newVersion} berhasil dikirim.",
            'data' => $proposal,
        ], 200);
    }
}
