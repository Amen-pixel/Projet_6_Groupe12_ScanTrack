<?php

namespace App\Http\Controllers;

use App\Models\Scan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ScanHistoryController extends Controller
{
    /**
     * Retourne l'historique des scans appartenant à l'utilisateur connecté.
     *
     * Filtres disponibles : from, to, country, city.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'country' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
        ]);

        $query = Scan::query()
            ->with('qrCode:id,user_id,name,type')
            ->whereHas('qrCode', function ($qrQuery) use ($request) {
                $qrQuery->where('user_id', $request->user()->id);
            });

        if (!empty($filters['from'])) {
            $query->whereDate('scanned_at', '>=', $filters['from']);
        }

        if (!empty($filters['to'])) {
            $query->whereDate('scanned_at', '<=', $filters['to']);
        }

        if (!empty($filters['country'])) {
            $query->where('country', 'like', '%' . $filters['country'] . '%');
        }

        if (!empty($filters['city'])) {
            $query->where('city', 'like', '%' . $filters['city'] . '%');
        }

        $history = $query
            ->orderByDesc('scanned_at')
            ->paginate(20)
            ->withQueryString();

        return response()->json([
            'data' => $history,
            'filters' => $filters,
        ]);
    }
}
