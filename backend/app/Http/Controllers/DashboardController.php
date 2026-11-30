<?php

namespace App\Http\Controllers;

use App\Models\Scan;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function getStats(Request $request)
    {
        $user = $request->user();

        // Uniquement les scans des QR de l'utilisateur connecté
        $scans = Scan::whereIn('qr_code_id', $user->qrCodes()->select('id'));

        return response()->json([
            'total_qr' => $user->qrCodes()->count(),
            'active_qr' => $user->qrCodes()->where('is_active', true)->count(),
            'total_scans' => (clone $scans)->count(),
            'scans_this_month' => (clone $scans)->where('scanned_at', '>=', now()->startOfMonth())->count(),
            'scans_by_day' => (clone $scans)
                ->where('scanned_at', '>=', now()->subDays(30))
                ->selectRaw('date(scanned_at) as day, count(*) as scans')
                ->groupBy('day')
                ->orderBy('day')
                ->get(),
            'top_qr_codes' => $user->qrCodes()
                ->orderByDesc('scan_count')
                ->take(5)
                ->get(['id', 'name', 'scan_count']),
        ]);
    }
}
