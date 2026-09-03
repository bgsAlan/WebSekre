<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Borrowing\StoreBorrowingRequest;
use App\Http\Requests\ReviewStatusRequest;
use App\Models\BorrowingRequest;
use App\Models\BorrowingItem;
use App\Models\RequestHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BorrowingRequestController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = BorrowingRequest::with(['user', 'division', 'items.inventory']);

        $isSekjen = $user->division && $user->division->code === 'SEKJEN';

        if ($user->role !== 'superadmin' && !$isSekjen) {
            $query->where('division_id', $user->division_id);
        }

        return response()->json($query->paginate(15));
    }

    public function store(StoreBorrowingRequest $request)
    {
        try {
            DB::beginTransaction();

            $documentPath = null;
            if ($request->hasFile('document')) {
                $documentPath = $request->file('document')->store('borrowing_documents', 'public');
            }

            $borrowing = BorrowingRequest::create([
                'tracking_code' => 'REQ-PINJAM-' . date('Ymd') . '-' . str_pad(random_int(1, 9999), 4, '0', STR_PAD_LEFT),
                'user_id' => $request->user()->id,
                'division_id' => $request->user()->division_id,
                'event_name' => $request->event_name,
                'purpose' => $request->purpose,
                'borrow_date' => $request->borrow_date,
                'return_date' => $request->return_date,
                'pic_name' => $request->pic_name,
                'pic_phone' => $request->pic_phone,
                'document_path' => $documentPath,
                'status' => 'pending'
            ]);

            foreach ($request->items as $item) {
                BorrowingItem::create([
                    'borrowing_request_id' => $borrowing->id,
                    'inventory_id' => $item['inventory_id'],
                    'quantity' => $item['quantity'],
                ]);
            }

            RequestHistory::create([
                'trackable_type' => BorrowingRequest::class,
                'trackable_id' => $borrowing->id,
                'tracking_code' => $borrowing->tracking_code,
                'action' => 'created',
                'previous_status' => null,
                'new_status' => 'pending',
                'user_id' => $request->user()->id,
                'notes' => 'Pengajuan peminjaman barang/ruang dibuat.'
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Borrowing request created successfully.',
                'data' => $borrowing->load('items.inventory')
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to create request.', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(Request $request, $id)
    {
        $borrowing = BorrowingRequest::with(['user', 'division', 'items.inventory', 'histories.user'])->findOrFail($id);
        $user = $request->user();

        $isSekjen = $user->division && $user->division->code === 'SEKJEN';

        if ($user->role !== 'superadmin' && !$isSekjen && $borrowing->division_id !== $user->division_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($borrowing);
    }

    public function review(ReviewStatusRequest $request, $id)
    {
        $user = $request->user();
        if ($user->role !== 'admin_sekre' && $user->role !== 'superadmin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $borrowing = BorrowingRequest::findOrFail($id);

        $isSekjen = $user->division && $user->division->code === 'SEKJEN';

        if ($user->role !== 'superadmin' && !$isSekjen && $borrowing->division_id !== $user->division_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $previousStatus = $borrowing->status;
        $borrowing->status = $request->status;
        if ($request->admin_notes) {
            $borrowing->admin_notes = $request->admin_notes;
        }
        $borrowing->save();

        RequestHistory::create([
            'trackable_type' => BorrowingRequest::class,
            'trackable_id' => $borrowing->id,
            'tracking_code' => $borrowing->tracking_code,
            'action' => 'status_updated',
            'previous_status' => $previousStatus,
            'new_status' => $request->status,
            'user_id' => $user->id,
            'notes' => $request->admin_notes ?? 'Status updated to ' . $request->status
        ]);

        return response()->json(['message' => 'Borrowing request reviewed successfully.', 'data' => $borrowing]);
    }
}
