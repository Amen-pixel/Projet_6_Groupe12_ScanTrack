<?php

namespace App\Http\Controllers;

use App\Models\QrCode;
use App\Models\Scan;
use App\Services\GeoLocator;
use App\Services\ReverseGeocoder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RedirectController extends Controller
{
    public function __invoke(Request $request, string $code)
    {
        $qr = QrCode::where('short_code', $code)->firstOrFail();

        if (! $qr->is_active) {
            return $this->unavailable('Ce QR code est désactivé.');
        }

        abort_unless(in_array($qr->type, ['url', 'text', 'email', 'sms', 'wifi', 'vcard', 'whatsapp']), 404);

        // Une adresse web doit commencer par http:// ou https://
        if ($this->isLink($qr)) {
            abort_unless(preg_match('#^https?://#i', $qr->content), 404);
        }

        if ($this->limitReached($qr)) {
            return $this->unavailable('La limite de scans de ce QR code est atteinte.');
        }

        $info = json_decode($qr->content, true) ?? [];

        // Lien et WhatsApp : on demande d'abord l'accord pour partager la position
        // GPS exacte du téléphone ; le scan n'est enregistré qu'ensuite (confirm()).
        if (in_array($qr->type, ['url', 'whatsapp'])) {
            return view('qr.consent', [
                'code' => $qr->short_code,
                'whatsapp' => $qr->type === 'whatsapp',
            ]);
        }

        // Autres types : le scan est enregistré tout de suite
        // (la position GPS reste partageable via le bouton sur la page).
        $scan = $this->recordScan($qr, $request);
        if (! $scan) {
            return $this->unavailable('La limite de scans de ce QR code est atteinte.');
        }

        return match ($qr->type) {
            'text' => view('qr.text', [
                'text' => $qr->content,
                'code' => $qr->short_code,
                'scanId' => $scan->id,
            ]),
            'email' => view('qr.action', [
                'title' => 'Envoyer un e-mail',
                'label' => 'Ouvrir ma messagerie',
                'link' => $this->link('mailto:'.($info['to'] ?? ''), [
                    'subject' => $info['subject'] ?? null,
                    'body' => $info['body'] ?? null,
                ]),
            ]),
            'sms' => view('qr.action', [
                'title' => 'Envoyer un SMS',
                'label' => 'Ouvrir mes messages',
                'link' => $this->link('sms:'.($info['phone'] ?? ''), ['body' => $info['message'] ?? null]),
            ]),
            'wifi' => view('qr.wifi', [
                'ssid' => $info['ssid'] ?? '',
                'password' => $info['password'] ?? '',
                'security' => $info['security'] ?? 'WPA',
                'code' => $qr->short_code,
                'scanId' => $scan->id,
            ]),
            'vcard' => response($this->vcard($info), 200, [
                'Content-Type' => 'text/vcard; charset=utf-8',
                'Content-Disposition' => 'attachment; filename="contact.vcf"',
            ]),
            default => abort(404),
        };
    }

    // POST (ou GET sans JavaScript) /r/{code}/confirm :
    // enregistre le scan — avec les coordonnées GPS si le visiteur les a
    // partagées, sinon sans (la ville IP sera complétée après la réponse)
    // — puis redirige vers la destination (lien ou conversation WhatsApp).
    public function confirm(Request $request, string $code): mixed
    {
        $qr = QrCode::where('short_code', $code)->firstOrFail();

        if (! $qr->is_active) {
            return $request->isMethod('POST')
                ? response()->json(['message' => 'Ce QR code est désactivé.'], 410)
                : $this->unavailable('Ce QR code est désactivé.');
        }

        abort_unless(in_array($qr->type, ['url', 'whatsapp']), 404);

        $scan = $this->recordScan($qr, $request, $this->validatedCoords($request));
        if (! $scan) {
            return $request->isMethod('POST')
                ? response()->json(['message' => 'La limite de scans de ce QR code est atteinte.'], 410)
                : $this->unavailable('La limite de scans de ce QR code est atteinte.');
        }

        $target = $this->target($qr);

        return $request->isMethod('POST')
            ? response()->json(['redirect' => $target])
            : redirect()->away($target);
    }

    // POST /r/{code}/geo : ajoute la position GPS (partagée via le bouton
    // des pages texte/WiFi) au scan qui vient d'être enregistré.
    public function geo(Request $request, string $code): JsonResponse
    {
        $data = $request->validate([
            'scan_id' => ['required', 'integer'],
            'lat' => ['required', 'numeric', 'between:-90,90'],
            'lng' => ['required', 'numeric', 'between:-180,180'],
            'accuracy' => ['nullable', 'integer', 'min:0'],
        ]);

        $qr = QrCode::where('short_code', $code)->firstOrFail();
        $scan = Scan::whereKey($data['scan_id'])->where('qr_code_id', $qr->id)->first();

        // Le GPS partagé remplace les coordonnées IP provisoires déjà remplies
        // entre-temps, mais n'écrase jamais un premier partage GPS.
        if ($scan && $scan->geo_source !== 'gps') {
            $scan->update([
                'latitude' => (float) $data['lat'],
                'longitude' => (float) $data['lng'],
                'accuracy' => $data['accuracy'] ?? null,
                'geo_source' => 'gps',
            ]);
            dispatch(fn () => $this->fillPlaceName($scan))->afterResponse();
        }

        return response()->json(['ok' => true]);
    }

    private function isLink(QrCode $qr): bool
    {
        return $qr->type === 'url';
    }

    private function limitReached(QrCode $qr): bool
    {
        return $qr->max_scans !== null && $qr->scan_count >= $qr->max_scans;
    }

    // Destination finale d'un QR lien ou WhatsApp
    private function target(QrCode $qr): string
    {
        if ($qr->type === 'whatsapp') {
            return $this->whatsappLink(json_decode($qr->content, true) ?? []);
        }

        return $qr->content;
    }

    // Coordonnées GPS envoyées par la page de consentement (null si refus/absentes)
    private function validatedCoords(Request $request): ?array
    {
        $lat = $request->input('lat');
        $lng = $request->input('lng');
        if (! is_numeric($lat) || ! is_numeric($lng)) {
            return null;
        }

        $lat = (float) $lat;
        $lng = (float) $lng;
        if ($lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
            return null;
        }

        $accuracy = $request->input('accuracy');

        return [
            'lat' => $lat,
            'lng' => $lng,
            'accuracy' => is_numeric($accuracy) && $accuracy >= 0 ? (int) round((float) $accuracy) : null,
        ];
    }

    // Enregistre un scan : +1 seulement si la limite n'est pas atteinte
    // (une seule requête SQL, donc deux scans simultanés ne peuvent pas dépasser la limite).
    // Les coordonnées GPS partagées priment ; la ville IP ne complète que ce qui manque.
    private function recordScan(QrCode $qr, Request $request, ?array $coords = null): ?Scan
    {
        $counted = QrCode::whereKey($qr->id)
            ->where(fn ($q) => $q->whereNull('max_scans')->orWhereColumn('scan_count', '<', 'max_scans'))
            ->increment('scan_count');

        if (! $counted) {
            return null;
        }

        $scan = Scan::create([
            'qr_code_id' => $qr->id,
            'ip_address' => $request->ip(),
            'latitude' => $coords['lat'] ?? null,
            'longitude' => $coords['lng'] ?? null,
            'accuracy' => $coords['accuracy'] ?? null,
            'geo_source' => $coords ? 'gps' : null,
            'device' => preg_match('/Mobile|Android|iPhone/i', (string) $request->userAgent()) ? 'mobile' : 'desktop',
            'user_agent' => $request->userAgent(),
            'scanned_at' => now(),
        ]);

        // Pays et ville sont cherchés après l'envoi de la réponse : le visiteur n'attend pas.
        // Les coordonnées GPS déjà enregistrées ne sont jamais écrasées par la ville IP.
        $ip = $request->ip();
        dispatch(function () use ($scan, $ip) {
            $geo = app(GeoLocator::class)->locate($ip);
            if ($geo) {
                $scan->refresh();
                $scan->update([
                    'country' => $scan->country ?? $geo['country'] ?? null,
                    'city' => $scan->city ?? $geo['city'] ?? null,
                    'latitude' => $scan->latitude ?? $geo['lat'] ?? null,
                    'longitude' => $scan->longitude ?? $geo['lon'] ?? null,
                    'geo_source' => $scan->geo_source ?? (isset($geo['lat']) ? 'ip' : null),
                ]);
            }
            // Nom du lieu réel (géocodage inverse) pour les positions GPS partagées
            $this->fillPlaceName($scan);
        })->afterResponse();

        return $scan;
    }

    // Remplit le nom du lieu (géocodage inverse OpenStreetMap, gratuit)
    // pour un scan dont la position GPS a été partagée avec accord.
    private function fillPlaceName(Scan $scan): void
    {
        $scan->refresh();
        if ($scan->geo_source !== 'gps' || $scan->latitude === null || $scan->place_name) {
            return;
        }

        $res = app(ReverseGeocoder::class)->lookup((float) $scan->latitude, (float) $scan->longitude);
        if (! $res) {
            return;
        }

        $scan->update([
            'place_name' => $res['name'],
            'city' => $scan->city ?? $res['city'],
            'country' => $scan->country ?? $res['country'],
        ]);
    }

    // Construit un lien mailto: ou sms: avec ses paramètres
    private function link(string $base, array $params): string
    {
        $query = http_build_query(array_filter($params), '', '&', PHP_QUERY_RFC3986);

        return $query ? "$base?$query" : $base;
    }

    // Lien wa.me : ouvre directement la conversation WhatsApp avec le numéro
    // (aucun besoin d'enregistrer le contact), message pré-rempli en option
    private function whatsappLink(array $i): string
    {
        $digits = preg_replace('/\D+/', '', (string) ($i['phone'] ?? ''));
        $url = 'https://wa.me/'.$digits;
        $message = trim((string) ($i['message'] ?? ''));

        return $message !== '' ? $url.'?text='.rawurlencode($message) : $url;
    }

    // Fabrique le fichier de contact (.vcf)
    private function vcard(array $i): string
    {
        $c = fn ($v) => str_replace(["\r", "\n", ';'], [' ', ' ', '\;'], (string) ($v ?? ''));

        $lines = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            'N:'.$c($i['last_name'] ?? '').';'.$c($i['first_name'] ?? '').';;;',
            'FN:'.trim($c($i['first_name'] ?? '').' '.$c($i['last_name'] ?? '')),
        ];
        if (! empty($i['company'])) {
            $lines[] = 'ORG:'.$c($i['company']);
        }
        if (! empty($i['phone'])) {
            $lines[] = 'TEL;TYPE=CELL:'.$c($i['phone']);
        }
        if (! empty($i['email'])) {
            $lines[] = 'EMAIL:'.$c($i['email']);
        }
        $lines[] = 'END:VCARD';

        return implode("\r\n", $lines)."\r\n";
    }

    private function unavailable(string $message)
    {
        return response()->view('qr.unavailable', ['message' => $message], 410);
    }
}
