<?php

namespace App\Http\Controllers;

use App\Models\QrCode;
use App\Models\Scan;
use App\Services\GeoLocator;
use Illuminate\Http\Request;

class RedirectController extends Controller
{
    public function __invoke(Request $request, string $code)
    {
        $qr = QrCode::where('short_code', $code)->firstOrFail();

        if (! $qr->is_active) {
            return $this->unavailable('Ce QR code est désactivé.');
        }

        // Seuls les types url et text sont gérés pour l'instant
        abort_unless(in_array($qr->type, ['url', 'text']), 404);

        // Une adresse web doit commencer par http:// ou https://
        if ($qr->type === 'url') {
            abort_unless(preg_match('#^https?://#i', $qr->content), 404);
        }

        // +1 seulement si la limite n'est pas atteinte : une seule requête SQL,
        // donc deux scans simultanés ne peuvent pas dépasser la limite
        $counted = QrCode::whereKey($qr->id)
            ->where(fn ($q) => $q->whereNull('max_scans')->orWhereColumn('scan_count', '<', 'max_scans'))
            ->increment('scan_count');

        if (! $counted) {
            return $this->unavailable('La limite de scans de ce QR code est atteinte.');
        }

        $scan = Scan::create([
            'qr_code_id' => $qr->id,
            'ip_address' => $request->ip(),
            'device' => preg_match('/Mobile|Android|iPhone/i', (string) $request->userAgent()) ? 'mobile' : 'desktop',
            'user_agent' => $request->userAgent(),
            'scanned_at' => now(),
        ]);

        // Pays et ville sont cherchés après l'envoi de la réponse : le visiteur n'attend pas
        $ip = $request->ip();
        dispatch(function () use ($scan, $ip) {
            $geo = app(GeoLocator::class)->locate($ip);
            if ($geo) {
                $scan->update([
                    'country' => $geo['country'] ?? null,
                    'city' => $geo['city'] ?? null,
                    'latitude' => $geo['lat'] ?? null,
                    'longitude' => $geo['lon'] ?? null,
                ]);
            }
        })->afterResponse();

        // Texte : on l'affiche. Lien : on redirige.
        if ($qr->type === 'text') {
            return view('qr.text', ['text' => $qr->content]);
        }

        return redirect()->away($qr->content);
    }

    private function unavailable(string $message)
    {
        return response()->view('qr.unavailable', ['message' => $message], 410);
    }
}
