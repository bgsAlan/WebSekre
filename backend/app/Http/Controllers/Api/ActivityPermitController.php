<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ActivityPermit\StoreActivityPermitRequest;
use App\Http\Requests\ReviewStatusRequest;
use App\Models\ActivityPermit;
use App\Models\RequestHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ActivityPermitController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = ActivityPermit::with(['user', 'division']);

        if ($user->role === 'divisi' || $user->role === 'admin_sekre') {
            $query->where('division_id', $user->division_id);
        }

        return response()->json($query->paginate(15));
    }

    public function store(StoreActivityPermitRequest $request)
    {
        try {
            DB::beginTransaction();

            $permit = ActivityPermit::create([
                'tracking_code' => 'REQ-SIK-' . date('Ymd') . '-' . str_pad(random_int(1, 9999), 4, '0', STR_PAD_LEFT),
                'user_id' => $request->user()->id,
                'division_id' => $request->user()->division_id,
                'activity_name' => $request->activity_name,
                'description' => $request->description,
                'location' => $request->location,
                'start_time' => $request->start_time,
                'end_time' => $request->end_time,
                'participants_count' => $request->participants_count,
                'target_audience' => $request->target_audience,
                'pic_name' => $request->pic_name,
                'pic_nim' => $request->pic_nim,
                'pic_phone' => $request->pic_phone,
                'status' => 'pending'
            ]);

            RequestHistory::create([
                'trackable_type' => ActivityPermit::class,
                'trackable_id' => $permit->id,
                'tracking_code' => $permit->tracking_code,
                'action' => 'created',
                'previous_status' => null,
                'new_status' => 'pending',
                'user_id' => $request->user()->id,
                'notes' => 'Request created.'
            ]);

            DB::commit();
            return response()->json(['message' => 'Activity permit requested successfully.', 'data' => $permit], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to create activity permit request', 'error' => $e->getMessage()], 500);
        }
    }

    public function show(Request $request, $id)
    {
        $permit = ActivityPermit::with(['user', 'division', 'histories.user'])->findOrFail($id);
        $user = $request->user();
        
        if ($user->role !== 'superadmin' && $permit->division_id !== $user->division_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($permit);
    }

    public function review(ReviewStatusRequest $request, $id)
    {
        $user = $request->user();
        if ($user->role !== 'admin_sekre' && $user->role !== 'superadmin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $permit = ActivityPermit::findOrFail($id);
        $previousStatus = $permit->status;
        $permit->status = $request->status;
        if ($request->admin_notes) {
            $permit->admin_notes = $request->admin_notes;
        }
        $permit->save();

        RequestHistory::create([
            'trackable_type' => ActivityPermit::class,
            'trackable_id' => $permit->id,
            'tracking_code' => $permit->tracking_code,
            'action' => 'status_updated',
            'previous_status' => $previousStatus,
            'new_status' => $request->status,
            'user_id' => $user->id,
            'notes' => $request->admin_notes ?? 'Status updated to ' . $request->status
        ]);

        return response()->json(['message' => 'Activity permit reviewed successfully.', 'data' => $permit]);
    }
}
