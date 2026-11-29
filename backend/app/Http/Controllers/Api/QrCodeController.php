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
