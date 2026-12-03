<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QrCode;
use Illuminate\Http\Request;

class QrManageController extends Controller
{
    // Liste des QR de l'utilisateur connecté
    public function index(Request $request)
    {
        return $request->user()->qrCodes()->latest()->get();
    }

    // Détail d'un QR (404 si ce n'est pas le sien), avec son logo
    public function show(Request $request, int $id)
    {
        return $request->user()->qrCodes()->findOrFail($id)->makeVisible('logo_data');
    }

    // Modifier nom, destination, limite, état et design
    public function update(Request $request, int $id)
    {
        $qr = $request->user()->qrCodes()->findOrFail($id);

        // La destination ne se modifie que pour les liens et les textes
        $contentRules = match ($qr->type) {
            'url' => ['sometimes', 'required', 'string', 'max:2000', 'url:http,https'],
            'text' => ['sometimes', 'required', 'string', 'max:2000'],
            default => ['prohibited'],
        };

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'content' => $contentRules,
            'max_scans' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'is_active' => ['sometimes', 'boolean'],
            'foreground_color' => ['sometimes', 'nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'background_color' => ['sometimes', 'nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            ...QrCode::styleRules(),
        ]);

        $changes = collect($data)->except('logo')->all();
        if ($request->has('logo')) {
            $changes['logo_data'] = $data['logo'] ?? null; // null = retirer le logo
        }
        $qr->update($changes);

        return $qr->fresh()->makeVisible('logo_data');
    }
}
