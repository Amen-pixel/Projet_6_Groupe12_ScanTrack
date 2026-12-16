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

        abort_unless(in_array($qr->type, ['url', 'text', 'email', 'sms', 'wifi', 'vcard', 'whatsapp']), 404);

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

        // Les types e-mail, SMS, WiFi, vCard et WhatsApp gardent leurs champs en JSON
        $info = json_decode($qr->content, true) ?? [];

        return match ($qr->type) {
            'url' => redirect()->away($qr->content),
            'text' => view('qr.text', ['text' => $qr->content]),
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
            // WhatsApp : redirection directe vers la conversation (wa.me)
            'whatsapp' => redirect()->away($this->whatsappLink($info)),
            'wifi' => view('qr.wifi', [
                'ssid' => $info['ssid'] ?? '',
                'password' => $info['password'] ?? '',
                'security' => $info['security'] ?? 'WPA',
            ]),
            'vcard' => response($this->vcard($info), 200, [
                'Content-Type' => 'text/vcard; charset=utf-8',
                'Content-Disposition' => 'attachment; filename="contact.vcf"',
            ]),
        };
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
