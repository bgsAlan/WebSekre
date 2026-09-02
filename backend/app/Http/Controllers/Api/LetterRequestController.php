<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LetterRequest\StoreLetterRequestRequest;
use App\Models\LetterRequest;
use App\Models\RequestHistory;
use App\Services\LetterNumberService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class LetterRequestController extends Controller
{
    /**
     * Display a listing of the letter requests.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = LetterRequest::query()->with(['user', 'division', 'category', 'approver']);

        // Role-based division scoping
        if (in_array($user->role, ['divisi', 'admin_sekre'])) {
            $query->where('division_id', $user->division_id);
        }

        // Filter by status if provided
        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        // Filter by letter category if provided
        if ($request->filled('letter_category_id')) {
            $query->where('letter_category_id', $request->query('letter_category_id'));
        }

        // Filter by search query if provided
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('tracking_code', 'like', "%{$search}%")
                    ->orWhere('letter_title', 'like', "%{$search}%")
                    ->orWhere('recipient', 'like', "%{$search}%");
            });
        }

        $perPage = (int) $request->query('per_page', 15);
        $letterRequests = $query->latest()->paginate($perPage);

        return response()->json($letterRequests, 200);
    }

    /**
     * Store a newly created letter request in storage.
     */
    public function store(StoreLetterRequestRequest $request): JsonResponse
    {
        $user = $request->user();

        // Generate unique tracking code
        do {
            $trackingCode = 'REQ-SRT-' . date('Ymd') . '-' . str_pad((string) random_int(1, 9999), 4, '0', STR_PAD_LEFT);
        } while (LetterRequest::where('tracking_code', $trackingCode)->exists());

        // Handle attachment file upload
        $attachmentPath = null;
        if ($request->hasFile('attachment_file')) {
            $attachmentPath = $request->file('attachment_file')->store('letter-attachments', 'public');
        }

        $letterRequest = DB::transaction(function () use ($request, $user, $trackingCode, $attachmentPath) {
            $created = LetterRequest::create([
                'tracking_code' => $trackingCode,
                'user_id' => $user->id,
                'division_id' => $user->division_id,
                'letter_category_id' => $request->input('letter_category_id'),
                'letter_title' => $request->input('letter_title'),
                'recipient' => $request->input('recipient'),
                'event_name' => $request->input('event_name'),
                'event_date_start' => $request->input('event_date_start'),
                'event_date_end' => $request->input('event_date_end'),
                'description' => $request->input('description'),
                'delegation_data' => $request->input('delegation_data'),
                'attachment_file' => $attachmentPath,
                'status' => 'pending',
            ]);

            $created->histories()->create([
                'tracking_code' => $trackingCode,
                'user_id' => $user->id,
                'action' => 'created',
                'previous_status' => null,
                'new_status' => 'pending',
                'notes' => 'Pengajuan surat berhasil dibuat.',
                'payload' => [
                    'letter_title' => $created->letter_title,
                    'recipient' => $created->recipient,
                    'letter_category_id' => $created->letter_category_id,
                    'attachment_file' => $attachmentPath,
                ],
            ]);

            return $created;
        });

        $letterRequest->load(['user', 'division', 'category', 'approver', 'histories.user']);

        return response()->json([
            'message' => 'Pengajuan surat berhasil dibuat.',
            'data' => $letterRequest,
        ], 201);
    }

    /**
     * Display the specified letter request.
     */
    public function show(LetterRequest $letterRequest): JsonResponse
    {
        $user = request()->user();

        // Authorization: User must belong to same division or be superadmin/pimpinan
        if (!in_array($user->role, ['superadmin', 'pimpinan']) && $user->division_id !== $letterRequest->division_id) {
            return response()->json([
                'message' => 'Unauthorized. Anda tidak memiliki akses ke pengajuan surat ini.',
            ], 403);
        }

        $letterRequest->load(['user', 'division', 'category', 'approver', 'histories.user']);

        return response()->json([
            'data' => $letterRequest,
        ], 200);
    }

    /**
     * Review, approve, or reject the letter request.
     */
    public function review(Request $request, LetterRequest $letterRequest): JsonResponse
    {
        $user = $request->user();

        // Authorization: Must be admin_sekre of the same division OR superadmin
        $isAuthorized = ($user->role === 'superadmin') ||
            ($user->role === 'admin_sekre' && $user->division_id === $letterRequest->division_id);

        if (!$isAuthorized) {
            return response()->json([
                'message' => 'Unauthorized. Hanya sekretaris divisi yang bersangkutan atau superadmin yang dapat meninjau pengajuan ini.',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'status' => ['required', 'string', 'in:in_review,approved,completed,rejected'],
            'admin_notes' => ['nullable', 'string'],
            'signed_file' => ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:10240'],
        ], [
            'status.required' => 'Status review wajib diisi.',
            'status.in' => 'Status review harus salah satu dari: in_review, approved, completed, rejected.',
            'signed_file.mimes' => 'Format file surat bertandatangan harus berupa PDF, DOC, atau DOCX.',
            'signed_file.max' => 'Ukuran file surat bertandatangan maksimal 10MB.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'The given data was invalid.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $previousStatus = $letterRequest->status;
        $newStatus = $request->input('status');

        $letterRequest = DB::transaction(function () use ($request, $letterRequest, $user, $previousStatus, $newStatus) {
            $letterRequest->status = $newStatus;

            if ($request->has('admin_notes')) {
                $letterRequest->admin_notes = $request->input('admin_notes');
            }

            // Status approved: Generate official letter reference number
            if ($newStatus === 'approved') {
                $service = new LetterNumberService();
                $result = $service->generateNextNumber();
                $letterRequest->sequence_number = $result['sequence'];
                $letterRequest->reference_number = $result['reference_number'];
                $letterRequest->approved_by = $user->id;
                $letterRequest->approved_at = now();
            }

            // Status completed: Handle optional signed file upload
            if ($newStatus === 'completed') {
                if ($request->hasFile('signed_file')) {
                    $letterRequest->signed_file = $request->file('signed_file')->store('letter-signed', 'public');
                }
                $letterRequest->completed_at = now();
            }

            $letterRequest->save();

            $letterRequest->histories()->create([
                'tracking_code' => $letterRequest->tracking_code,
                'user_id' => $user->id,
                'action' => $newStatus,
                'previous_status' => $previousStatus,
                'new_status' => $newStatus,
                'notes' => $request->input('admin_notes') ?? "Status pengajuan diubah menjadi {$newStatus}.",
                'payload' => [
                    'reference_number' => $letterRequest->reference_number,
                    'sequence_number' => $letterRequest->sequence_number,
                    'signed_file' => $letterRequest->signed_file,
                    'admin_notes' => $letterRequest->admin_notes,
                ],
            ]);

            return $letterRequest;
        });

        $letterRequest->load(['user', 'division', 'category', 'approver', 'histories.user']);

        return response()->json([
            'message' => "Pengajuan surat berhasil diperbarui ke status {$newStatus}.",
            'data' => $letterRequest,
        ], 200);
    }
}
