<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class ReverseGeocoder
{
    // Coordonnées GPS -> nom du lieu (« Rue X, Quartier, Ville, Région, Pays »)
    // via le géocodage inverse gratuit d'OpenStreetMap (Nominatim, sans clé).
    // Résultat mis en cache 30 jours par coordonnées arrondies (charte d'usage : < 1 req/s).
    public function lookup(float $lat, float $lng): ?array
    {
        $key = 'revgeo:'.round($lat, 5).','.round($lng, 5);

        return Cache::remember($key, 2592000, function () use ($lat, $lng) {
            try {
                $r = Http::timeout(4)
                    ->withHeaders(['User-Agent' => 'ScanTrack/1.0 (projet scolaire, contact: dev@scantrack.local)'])
                    ->get('https://nominatim.openstreetmap.org/reverse', [
                        'lat' => $lat,
                        'lon' => $lng,
                        'format' => 'jsonv2',
                        'zoom' => 18,
                        'addressdetails' => 1,
                        'accept-language' => 'fr',
                    ]);
            } catch (\Throwable) {
                return null;
            }

            if (! $r->ok()) {
                return null;
            }

            $j = $r->json();
            $a = $j['address'] ?? [];

            $road = trim(($a['house_number'] ?? '').' '.($a['road'] ?? ''));
            $district = $a['suburb'] ?? $a['neighbourhood'] ?? $a['quarter'] ?? $a['city_district'] ?? null;
            $city = $a['city'] ?? $a['town'] ?? $a['village'] ?? $a['municipality'] ?? null;

            $parts = array_values(array_filter(array_unique([
                $road !== '' ? $road : null,
                $district,
                $city,
                $a['state'] ?? null,
                $a['country'] ?? null,
            ])));

            $name = $parts ? implode(', ', $parts) : ($j['display_name'] ?? null);
            if ($name && mb_strlen($name) > 255) {
                $name = mb_strimwidth($name, 0, 252, '…');
            }

            return $name ? [
                'name' => $name,
                'city' => $city,
                'country' => $a['country'] ?? null,
            ] : null;
        });
    }
}
