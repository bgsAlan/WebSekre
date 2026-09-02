<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SignatureRequest\StoreSignatureRequest;
use App\Http\Requests\ReviewStatusRequest;
use App\Models\SignatureRequest;
use App\Models\RequestHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class SignatureRequestController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = SignatureRequest::with(['user', 'division']);

        if ($user->role === 'divisi' || $user->role === 'admin_sekre') {
            $query->where('division_id', $user->division_id);
        }

        return response()->json($query->paginate(15));
    }

    public function store(StoreSignatureRequest $request)
    {
        try {
            DB::beginTransaction();

            $draftFilePath = $request->file('draft_file')->store('signature-drafts', 'public');

            $signatureRequest = SignatureRequest::create([
                'tracking_code' => 'REQ-TTD-' . date('Ymd') . '-' . str_pad(random_int(1, 9999), 4, '0', STR_PAD_LEFT),
                'user_id' => $request->user()->id,
                'division_id' => $request->user()->division_id,
                'document_title' => $request->document_title,
                'document_type' => $request->document_type,
                'target_signer' => $request->target_signer,
                'notes' => $request->notes,
                'draft_file' => $draftFilePath,
                'status' => 'pending'
            ]);

            RequestHistory::create([
                'trackable_type' => SignatureRequest::class,
                'trackable_id' => $signatureRequest->id,
                'tracking_code' => $signatureRequest->tracking_code,
                'action' => 'created',
                'previous_status' => null,
                'new_status' => 'pending',
                'user_id' => $request->user()->id,
                'notes' => 'Signature request created.'
            ]);

            DB::commit();
            return response()->json(['message' => 'Signature requested successfully.', 'data' => $signatureRequest], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to create signature request', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(Request $request, $id)
    {
        $signatureRequest = SignatureRequest::with(['user', 'division', 'histories.user'])->findOrFail($id);
        $user = $request->user();
        
        if ($user->role !== 'superadmin' && $signatureRequest->division_id !== $user->division_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($signatureRequest);
    }

    public function review(ReviewStatusRequest $request, $id)
    {
        $user = $request->user();
        if ($user->role !== 'admin_sekre' && $user->role !== 'superadmin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $signatureRequest = SignatureRequest::findOrFail($id);
        $previousStatus = $signatureRequest->status;
        $signatureRequest->status = $request->status;

        if ($request->admin_notes) {
            $signatureRequest->admin_notes = $request->admin_notes;
        }

        if ($request->status === 'signed') {
            if ($request->hasFile('signed_file')) {
                // Delete old signed file if exists
                if ($signatureRequest->signed_file) {
                    Storage::disk('public')->delete($signatureRequest->signed_file);
                }
                $signedFilePath = $request->file('signed_file')->store('signature-completed', 'public');
                $signatureRequest->signed_file = $signedFilePath;
            }
            
            $signatureRequest->signed_by = $user->id;
            $signatureRequest->signed_at = now();
        }

        $signatureRequest->save();

        RequestHistory::create([
            'trackable_type' => SignatureRequest::class,
            'trackable_id' => $signatureRequest->id,
            'tracking_code' => $signatureRequest->tracking_code,
            'action' => 'status_updated',
            'previous_status' => $previousStatus,
            'new_status' => $request->status,
            'user_id' => $user->id,
            'notes' => $request->admin_notes ?? 'Status updated to ' . $request->status
        ]);

        return response()->json(['message' => 'Signature request reviewed successfully.', 'data' => $signatureRequest]);
    }
}
