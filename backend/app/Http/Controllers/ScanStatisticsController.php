<?php

namespace App\Http\Controllers;

use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ScanStatisticsController extends Controller
{
    /**
     * Retourne les statistiques des QR codes de l'utilisateur connecté.
     *
     * Filtres disponibles : from, to.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
        ]);

        $baseQuery = DB::table('scans')
            ->join('qr_codes', 'qr_codes.id', '=', 'scans.qr_code_id')
            ->where('qr_codes.user_id', $request->user()->id);

        $this->applyDateFilters($baseQuery, $filters);

        $totalScans = (clone $baseQuery)->count('scans.id');

        // DATE() est compatible avec SQLite et les versions courantes de MySQL.
        $scansByDay = (clone $baseQuery)
            ->selectRaw('DATE(scans.scanned_at) AS day, COUNT(scans.id) AS total')
            ->groupByRaw('DATE(scans.scanned_at)')
            ->orderBy('day')
            ->get();

        $scansByZone = (clone $baseQuery)
            ->selectRaw('scans.country, scans.city, COUNT(scans.id) AS total')
            ->groupBy('scans.country', 'scans.city')
            ->orderByDesc('total')
            ->limit(10)
            ->get();

        $topQrCodes = (clone $baseQuery)
            ->selectRaw('qr_codes.id AS qr_code_id, qr_codes.name, COUNT(scans.id) AS total_scans')
            ->groupBy('qr_codes.id', 'qr_codes.name')
            ->orderByDesc('total_scans')
            ->limit(10)
            ->get();

        return response()->json([
            'total_scans' => $totalScans,
            'scans_by_day' => $scansByDay,
            'scans_by_zone' => $scansByZone,
            'top_qr_codes' => $topQrCodes,
            'filters' => $filters,
        ]);
    }

    private function applyDateFilters(Builder $query, array $filters): void
    {
        if (!empty($filters['from'])) {
            $query->whereDate('scans.scanned_at', '>=', $filters['from']);
        }

        if (!empty($filters['to'])) {
            $query->whereDate('scans.scanned_at', '<=', $filters['to']);
        }
    }
}
