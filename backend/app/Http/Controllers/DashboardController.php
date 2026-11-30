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

    public function exportCsv()
    {
        // On récupère l'utilisateur connecté grâce à Sanctum
        $user = auth()->user();

        // On récupère les scans UNIQUEMENT pour les QR codes de cet utilisateur
        // (On suppose que la relation entre User et QrCode existe)
        $scans = \App\Models\Scan::whereHas('qrCode', function($query) use ($user) {
            $query->where('user_id', $user->id);
        })->get();

        $fileName = 'historique_scans.csv';

        $headers = [
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=$fileName",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $callback = function() use($scans) {
            $file = fopen('php://output', 'w');
            
            // Titres des colonnes (avec le point-virgule pour Excel !)
            fputcsv($file, ['ID Scan', 'ID QR Code', 'Pays', 'Ville', 'Appareil', 'Date du scan'], ';');

            foreach ($scans as $scan) {
                fputcsv($file, [
                    $scan->id, 
                    $scan->qr_code_id, 
                    $scan->country, 
                    $scan->city, 
                    $scan->device, 
                    $scan->scanned_at
                ], ';');
            }
            
            fclose($file);
        };

        return response()->streamDownload($callback, $fileName, $headers);
    }
}
