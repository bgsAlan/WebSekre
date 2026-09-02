<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use App\Models\InventoryCategory;
use Illuminate\Http\Request;

class InventoryItemController extends Controller
{
    public function index(Request $request)
    {
        $query = Inventory::with('category')->where('is_active', true);
        
        $inventories = $query->get();

        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');

        if ($startDate && $endDate) {
            foreach ($inventories as $inv) {
                // Find all overlapping approved/borrowed/overdue requests
                $borrowedQuantity = \App\Models\BorrowingItem::where('inventory_id', $inv->id)
                    ->whereHas('borrowingRequest', function ($q) use ($startDate, $endDate) {
                        $q->whereIn('status', ['approved', 'borrowed', 'overdue'])
                          ->where('borrow_date', '<', $endDate)
                          ->where('return_date', '>', $startDate);
                    })
                    ->sum('quantity');

                $inv->available_in_period = max(0, $inv->quantity_total - $borrowedQuantity);
            }
        } else {
            foreach ($inventories as $inv) {
                $inv->available_in_period = $inv->quantity_total;
            }
        }

        return response()->json(['data' => $inventories]);
    }
    
    public function categories()
    {
        return response()->json(['data' => InventoryCategory::all()]);
    }
}
