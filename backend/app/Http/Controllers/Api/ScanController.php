<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Scan;
use Illuminate\Http\Request;

class ScanController extends Controller
{
    // Les scans des QR de l'utilisateur connecté, avec les filtres de la page Historique
    private function query(Request $request)
    {
        $request->validate([
            'qr_id' => ['nullable', 'integer'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'country' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
        ]);

        return Scan::query()
            ->whereIn('qr_code_id', $request->user()->qrCodes()->select('id'))
            ->when($request->filled('qr_id'), fn ($q) => $q->where('qr_code_id', $request->qr_id))
            ->when($request->filled('from'), fn ($q) => $q->where('scanned_at', '>=', $request->date('from')->startOfDay()))
            ->when($request->filled('to'), fn ($q) => $q->where('scanned_at', '<=', $request->date('to')->endOfDay()))
            ->when($request->filled('country'), fn ($q) => $q->where('country', $request->country))
            ->when($request->filled('city'), fn ($q) => $q->where('city', $request->city));
    }

    // GET /api/scans : liste paginée (10 par page)
    public function index(Request $request)
    {
        $page = $this->query($request)->latest('scanned_at')->paginate(10);

        return response()->json([
            'data' => collect($page->items())->map(fn ($s) => [
                'id' => $s->id,
                'qr_id' => $s->qr_code_id,
                'scanned_at' => $s->scanned_at,
                'ip_address' => $s->ip_address,
                'country' => $s->country,
                'city' => $s->city,
                'device' => $s->device,
                'latitude' => $s->latitude,
                'longitude' => $s->longitude,
                'accuracy' => $s->accuracy,
                'geo_source' => $s->geo_source,
                'place_name' => $s->place_name,
            ]),
            'meta' => [
                'current_page' => $page->currentPage(),
                'last_page' => $page->lastPage(),
                'total' => $page->total(),
            ],
        ]);
    }

    // GET /api/scans/stats : total, scans par jour, par pays, top des QR
    public function stats(Request $request)
    {
        $base = $this->query($request);

        $topQr = (clone $base)
            ->selectRaw('qr_code_id, count(*) as count')
            ->groupBy('qr_code_id')
            ->orderByDesc('count')
            ->take(5)
            ->get();
        $byCity = (clone $base)
            ->whereNotNull('city')
            ->selectRaw('city, country, count(*) as count')
            ->groupBy('city', 'country')
            ->orderByDesc('count')
            ->limit(10)
            ->get();

        $names = $request->user()->qrCodes()->pluck('name', 'id');

        return response()->json([
            'total' => (clone $base)->count(),
            'by_day' => (clone $base)
                ->selectRaw('date(scanned_at) as date, count(*) as count')
                ->groupBy('date')
                ->orderBy('date')
                ->get(),
            'by_zone' => (clone $base)
                ->whereNotNull('country')
                ->selectRaw('country, count(*) as count, avg(latitude) as lat, avg(longitude) as lon')
                ->groupBy('country')
                ->orderByDesc('count')
                ->get(),
            'by_city' => $byCity->map(fn ($r) => [
                'city' => $r->city,
                'country' => $r->country,
                'count' => (int) $r->count,
            ]),
            'top_qr' => $topQr->map(fn ($r) => [
                'qr_id' => $r->qr_code_id,
                'name' => $names[$r->qr_code_id] ?? "QR #{$r->qr_code_id}",
                'count' => $r->count,
            ]),
        ]);
    }

    // GET /api/scans/zones : pays et villes disponibles pour les menus de filtres
    public function zones(Request $request)
    {
        $base = Scan::query()->whereIn('qr_code_id', $request->user()->qrCodes()->select('id'));

        return response()->json([
            'countries' => (clone $base)->whereNotNull('country')->distinct()->orderBy('country')->pluck('country'),
            'cities' => (clone $base)->whereNotNull('city')->distinct()->orderBy('city')->pluck('city'),
        ]);
    }

    // GET /api/scans/map-points : un point par scan localisé (pour la carte du tableau de bord)
    // Coordonnées GPS précises si le visiteur a partagé sa position, sinon ville IP.
    public function mapPoints(Request $request)
    {
        $request->validate([
            'qr_id' => ['nullable', 'integer'],
        ]);

        $scans = Scan::query()
            ->whereIn('qr_code_id', $request->user()->qrCodes()->select('id'))
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->when($request->filled('qr_id'), fn ($q) => $q->where('qr_code_id', $request->qr_id))
            ->with('qrCode:id,name')
            ->latest('scanned_at')
            ->take(500)
            ->get();

        return response()->json($scans->map(fn ($s) => [
            'lat' => (float) $s->latitude,
            'lng' => (float) $s->longitude,
            'accuracy' => $s->accuracy,
            'geo_source' => $s->geo_source,
            'place_name' => $s->place_name,
            'country' => $s->country,
            'city' => $s->city,
            'device' => $s->device,
            'scanned_at' => $s->scanned_at,
            'qr_name' => $s->qrCode?->name,
        ]));
    }
}
