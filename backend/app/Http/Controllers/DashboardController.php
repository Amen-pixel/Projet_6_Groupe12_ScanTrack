<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\QrCode;
use App\Models\Scan;

class DashboardController extends Controller
{
    public function getStats()
    {
        // 1. Total de QR codes
        $totalQr = QrCode::count();

        // 2. Total de scans
        $totalScans = Scan::count();

        // 3. QR les plus scannés
        $topQrCodes = Scan::select('qr_code_id')
            ->selectRaw('count(*) as scans_count')
            ->groupBy('qr_code_id')
            ->orderByDesc('scans_count')
            ->take(5)
            ->get();

        // On renvoie tout ça en format JSON pour React (Godo)
        return response()->json([
            'total_qr' => $totalQr,
            'total_scans' => $totalScans,
            'top_qr_codes' => $topQrCodes
        ]);
    }
}