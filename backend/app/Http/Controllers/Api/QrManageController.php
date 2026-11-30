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
        ]));

        return $qr;
    }
}
