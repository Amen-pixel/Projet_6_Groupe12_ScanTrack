<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QrCode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class QrCodeController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $type = $request->input('type');

        // Champs propres à chaque type de QR code
        $fields = match ($type) {
            'url' => ['content' => ['required', 'string', 'max:2000', 'url:http,https']],
            'text' => ['content' => ['required', 'string', 'max:2000']],
            'email' => [
                'to' => ['required', 'email', 'max:255'],
                'subject' => ['nullable', 'string', 'max:200'],
                'body' => ['nullable', 'string', 'max:1000'],
            ],
            'sms' => [
                'phone' => ['required', 'string', 'max:30'],
                'message' => ['nullable', 'string', 'max:500'],
            ],
            'whatsapp' => [
                'phone' => ['required', 'string', 'max:30', 'regex:/^\+?[0-9\s().-]+$/'],
                'message' => ['nullable', 'string', 'max:500'],
            ],
            'wifi' => [
                'ssid' => ['required', 'string', 'max:100'],
                'password' => ['nullable', 'string', 'max:100'],
                'security' => ['required', 'in:WPA,WEP,nopass'],
            ],
            'vcard' => [
                'first_name' => ['required', 'string', 'max:100'],
                'last_name' => ['nullable', 'string', 'max:100'],
                'phone' => ['nullable', 'string', 'max:30'],
                'email' => ['nullable', 'email', 'max:255'],
                'company' => ['nullable', 'string', 'max:100'],
            ],
            default => [],
        };

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:url,text,email,sms,wifi,vcard,whatsapp'],
            'max_scans' => ['nullable', 'integer', 'min:1'], // vide = illimité
            'foreground_color' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'background_color' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            ...QrCode::styleRules(),
            ...$fields,
        ]);

        // WhatsApp : numéro nettoyé en chiffres au format international
        // (attendu par les liens wa.me, sans « + », espaces ni séparateurs)
        if ($type === 'whatsapp') {
            $digits = preg_replace('/\D+/', '', $data['phone']);
            if (strlen($digits) < 7 || strlen($digits) > 15) {
                throw ValidationException::withMessages([
                    'phone' => ["Numéro invalide : mets le numéro au format international, avec l'indicatif du pays (ex. +229 01 23 45 67)."],
                ]);
            }
            $data['phone'] = $digits;
        }

        // WiFi : le QR contient directement les paramètres du réseau au format
        // standard WIFI:... — au scan, le téléphone propose la connexion en un appui.
        // Contrepartie assumée : ces scans ne passent pas par /r/{code}, donc pas de comptage.
        if ($type === 'wifi') {
            $esc = fn ($v) => str_replace(
                ['\\', ';', ',', ':', '"'],
                ['\\\\', '\\;', '\\,', '\\:', '\\"'],
                (string) $v
            );
            $content = 'WIFI:T:'.$data['security'].';S:'.$esc($data['ssid']).';';
            if ($data['security'] !== 'nopass' && ! empty($data['password'])) {
                $content .= 'P:'.$esc($data['password']).';';
            }
            $content .= ';';
        } elseif (in_array($type, ['url', 'text'])) {
            $content = $data['content'];
        } else {
            // Autres types : les champs sont gardés en JSON.
            $content = json_encode(array_intersect_key($data, $fields), JSON_UNESCAPED_UNICODE);
        }

        $qrCode = $request->user()->qrCodes()->create([
            'name' => $data['name'],
            'type' => $type,
            'content' => $content,
            'max_scans' => $data['max_scans'] ?? null,
            'foreground_color' => $data['foreground_color'] ?? '#000000',
            'background_color' => $data['background_color'] ?? '#FFFFFF',
            'style' => $data['style'] ?? null,
            'logo_data' => $data['logo'] ?? null,
            'short_code' => $this->generateShortCode(),
        ]);

        // refresh() recharge les valeurs par défaut (scan_count...)
        return response()->json($qrCode->refresh()->makeVisible('logo_data'), 201);
    }

    // Génère un code court qui n'existe pas encore dans la base
    private function generateShortCode(): string
    {
        do {
            $code = Str::random(8);
        } while (QrCode::where('short_code', $code)->exists());

        return $code;
    }
}
