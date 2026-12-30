<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\LetterRequest;
use App\Models\Proposal;
use App\Models\BorrowingRequest;
use App\Models\ActivityPermit;
use App\Models\SignatureRequest;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        $scope = function($query) use ($user) {
            if ($user->role !== 'superadmin') {
                $query->where('division_id', $user->division_id);
            }
        };

        // Surat Menyurat
        $suratQuery = clone LetterRequest::query();
        $scope($suratQuery);
        $totalSurat = $suratQuery->count();
        $pendingSurat = (clone $suratQuery)->whereIn('status', ['pending', 'in_review'])->count();

        // Proposal
        $proposalQuery = clone Proposal::query();
        $scope($proposalQuery);
        $totalProposal = $proposalQuery->count();
        $pendingProposal = (clone $proposalQuery)->whereIn('status', ['pending', 'under_review', 'needs_revision'])->count();

        // Peminjaman
        $pinjamQuery = clone BorrowingRequest::query();
        $scope($pinjamQuery);
        $totalPinjam = $pinjamQuery->count();
        $activePinjam = (clone $pinjamQuery)->whereIn('status', ['pending', 'approved', 'borrowed'])->count();

        // SIK
        $sikQuery = clone ActivityPermit::query();
        $scope($sikQuery);
        $totalSik = $sikQuery->count();
        $pendingSik = (clone $sikQuery)->where('status', 'pending')->count();

        // TTD
        $ttdQuery = clone SignatureRequest::query();
        $scope($ttdQuery);
        $totalTtd = $ttdQuery->count();
        $pendingTtd = (clone $ttdQuery)->where('status', 'pending')->count();

        // Recent Activity (combine latest from all 5)
        $activities = [];

        $recentSurat = (clone $suratQuery)->latest()->take(3)->get()->map(function($i) {
            return ['id' => $i->id, 'type' => 'Surat', 'title' => $i->letter_title, 'status' => $i->status, 'date' => $i->created_at];
        });
        $recentProposal = (clone $proposalQuery)->latest()->take(3)->get()->map(function($i) {
            return ['id' => $i->id, 'type' => 'Proposal', 'title' => $i->title, 'status' => $i->status, 'date' => $i->created_at];
        });
        $recentPinjam = (clone $pinjamQuery)->latest()->take(3)->get()->map(function($i) {
            return ['id' => $i->id, 'type' => 'Peminjaman', 'title' => $i->event_name, 'status' => $i->status, 'date' => $i->created_at];
        });
        
        $activities = collect([...$recentSurat, ...$recentProposal, ...$recentPinjam])
            ->sortByDesc('date')
            ->take(5)
            ->values();

        return response()->json([
            'stats' => [
                'surat' => ['total' => $totalSurat, 'pending' => $pendingSurat],
                'proposal' => ['total' => $totalProposal, 'pending' => $pendingProposal],
                'peminjaman' => ['total' => $totalPinjam, 'active' => $activePinjam],
                'sik' => ['total' => $totalSik, 'pending' => $pendingSik],
                'ttd' => ['total' => $totalTtd, 'pending' => $pendingTtd],
            ],
            'recent_activities' => $activities
        ]);
    }
}
