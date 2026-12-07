<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QrCode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class QrCodeController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $contentRules = ['required', 'string', 'max:2000'];

        // Pour le type URL, le contenu doit être une adresse web valide
        if ($request->input('type') === 'url') {
            $contentRules[] = 'url:http,https';
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:url,text'],
            'content' => $contentRules,
            'max_scans' => ['nullable', 'integer', 'min:1'], // vide = illimité
        ], [
            'name.required' => 'Le nom du QR code est obligatoire.',
            'name.string' => 'Le nom du QR code doit être une chaîne de caractères.',
            'name.max' => 'Le nom du QR code ne doit pas dépasser 255 caractères.',
            'type.required' => 'Le type de QR code est obligatoire.',
            'type.in' => 'Le type de QR code doit être « url » ou « text ».',
            'content.required' => 'Le contenu du QR code est obligatoire.',
            'content.string' => 'Le contenu du QR code doit être une chaîne de caractères.',
            'content.max' => 'Le contenu du QR code ne doit pas dépasser 2000 caractères.',
            'content.url' => 'Le contenu doit être une URL valide commençant par http:// ou https://.',
            'max_scans.integer' => 'La limite de scans doit être un nombre entier.',
            'max_scans.min' => 'La limite de scans doit être au moins égale à :min.',
        ]);

        $qrCode = $request->user()->qrCodes()->create([
            ...$data,
            'short_code' => $this->generateShortCode(),
        ]);

        // refresh() recharge les valeurs par défaut (scan_count, couleurs...)
        return response()->json($qrCode->refresh(), 201);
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