<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class QrManageController extends Controller
{
    // Liste des QR de l'utilisateur connecté
    public function index(Request $request)
    {
        return $request->user()->qrCodes()->latest()->get();
    }

    // Détail d'un QR (404 si ce n'est pas le sien)
    public function show(Request $request, int $id)
    {
        return $request->user()->qrCodes()->findOrFail($id);
    }

    // Modifier la limite (null = illimité) et/ou activer/désactiver
    public function update(Request $request, int $id)
    {
        $qr = $request->user()->qrCodes()->findOrFail($id);

        $qr->update($request->validate([
            'max_scans' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'is_active' => ['sometimes', 'boolean'],
        ], [
            'max_scans.integer' => 'La limite de scans doit être un nombre entier.',
            'max_scans.min' => 'La limite de scans doit être au moins égale à :min.',
            'is_active.boolean' => "Le statut d'activation doit être un booléen (vrai ou faux).",
        ]));

        return $qr;
    }
}