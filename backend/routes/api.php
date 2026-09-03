<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LetterRequestController;
use App\Http\Controllers\Api\ProposalController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Auth Routes (Public)
|--------------------------------------------------------------------------
*/

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

/*
|--------------------------------------------------------------------------
| Protected Routes (Requires Sanctum Token)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Dashboard Stats
    Route::get('/dashboard/stats', [\App\Http\Controllers\Api\DashboardController::class, 'index']);

    // Letter Requests (Surat Menyurat)
    Route::prefix('letter-requests')->group(function () {
        Route::get('/', [LetterRequestController::class, 'index']);
        Route::post('/', [LetterRequestController::class, 'store'])->middleware('role:divisi');
        Route::get('/{letterRequest}', [LetterRequestController::class, 'show']);
        Route::post('/{letterRequest}/review', [LetterRequestController::class, 'review'])->middleware('role:admin_sekre,superadmin');
    });

    // Proposals & LPJ
    Route::prefix('proposals')->group(function () {
        Route::get('/', [ProposalController::class, 'index']);
        Route::post('/', [ProposalController::class, 'store'])->middleware('role:divisi');
        Route::get('/{proposal}', [ProposalController::class, 'show']);
        Route::post('/{proposal}/review', [ProposalController::class, 'review'])->middleware('role:admin_sekre,superadmin');
        Route::post('/{proposal}/revision', [ProposalController::class, 'submitRevision'])->middleware('role:divisi');
    });
    // Borrowing Requests (Peminjaman Ruang & Barang)
    // Inventory Master Data
    Route::get('/inventory', [\App\Http\Controllers\Api\InventoryItemController::class, 'index']);
    Route::post('/inventory', [\App\Http\Controllers\Api\InventoryItemController::class, 'store'])->middleware('role:superadmin');
    Route::put('/inventory/{inventory}', [\App\Http\Controllers\Api\InventoryItemController::class, 'update'])->middleware('role:superadmin');
    Route::delete('/inventory/{inventory}', [\App\Http\Controllers\Api\InventoryItemController::class, 'destroy'])->middleware('role:superadmin');
    Route::get('/inventory/categories', [\App\Http\Controllers\Api\InventoryItemController::class, 'categories']);

    Route::prefix('borrowing-requests')->group(function () {
        Route::get('/', [\App\Http\Controllers\Api\BorrowingRequestController::class, 'index']);
        Route::post('/', [\App\Http\Controllers\Api\BorrowingRequestController::class, 'store'])->middleware('role:divisi');
        Route::get('/{borrowingRequest}', [\App\Http\Controllers\Api\BorrowingRequestController::class, 'show']);
        Route::post('/{borrowingRequest}/review', [\App\Http\Controllers\Api\BorrowingRequestController::class, 'review'])->middleware('role:admin_sekre,superadmin');
    });

    // Activity Permits (Surat Izin Kegiatan / SIK)
    Route::prefix('activity-permits')->group(function () {
        Route::get('/', [\App\Http\Controllers\Api\ActivityPermitController::class, 'index']);
        Route::post('/', [\App\Http\Controllers\Api\ActivityPermitController::class, 'store'])->middleware('role:divisi');
        Route::get('/{activityPermit}', [\App\Http\Controllers\Api\ActivityPermitController::class, 'show']);
        Route::post('/{activityPermit}/review', [\App\Http\Controllers\Api\ActivityPermitController::class, 'review'])->middleware('role:admin_sekre,superadmin');
    });

    // Signature Requests (Pengajuan Tanda Tangan)
    Route::prefix('signature-requests')->group(function () {
        Route::get('/', [\App\Http\Controllers\Api\SignatureRequestController::class, 'index']);
        Route::post('/', [\App\Http\Controllers\Api\SignatureRequestController::class, 'store'])->middleware('role:divisi');
        Route::get('/{signatureRequest}', [\App\Http\Controllers\Api\SignatureRequestController::class, 'show']);
        Route::post('/{signatureRequest}/review', [\App\Http\Controllers\Api\SignatureRequestController::class, 'review'])->middleware('role:admin_sekre,superadmin');
    });
});
