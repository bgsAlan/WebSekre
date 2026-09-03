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

    public function store(Request $request)
    {
        if ($request->user()->role !== 'superadmin') {
            return response()->json(['message' => 'Unauthorized. Only superadmin can add inventory.'], 403);
        }

        $validated = $request->validate([
            'category_id' => 'required|exists:inventory_categories,id',
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50',
            'type' => 'required|in:room,item',
            'description' => 'nullable|string',
            'quantity_total' => 'required|integer|min:1',
            'location' => 'nullable|string',
            'condition' => 'nullable|string|in:good,fair,poor,damaged',
            'image' => 'nullable|string',
            'is_active' => 'boolean'
        ]);

        $validated['quantity_available'] = $validated['quantity_total'];

        $inventory = Inventory::create($validated);

        return response()->json([
            'message' => 'Inventory created successfully',
            'data' => $inventory
        ], 201);
    }

    public function update(Request $request, Inventory $inventory)
    {
        if ($request->user()->role !== 'superadmin') {
            return response()->json(['message' => 'Unauthorized. Only superadmin can edit inventory.'], 403);
        }

        $validated = $request->validate([
            'category_id' => 'required|exists:inventory_categories,id',
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50',
            'type' => 'required|in:room,item',
            'description' => 'nullable|string',
            'quantity_total' => 'required|integer|min:1',
            'location' => 'nullable|string',
            'condition' => 'nullable|string|in:good,fair,poor,damaged',
            'is_active' => 'boolean'
        ]);

        $inventory->update($validated);

        return response()->json([
            'message' => 'Inventory updated successfully',
            'data' => $inventory
        ]);
    }

    public function destroy(Request $request, Inventory $inventory)
    {
        if ($request->user()->role !== 'superadmin') {
            return response()->json(['message' => 'Unauthorized. Only superadmin can delete inventory.'], 403);
        }

        $inventory->delete();

        return response()->json(['message' => 'Inventory deleted successfully']);
    }
}
