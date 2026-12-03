<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class GeoLocator
{
    // Renvoie pays, ville et coordonnées d'une adresse IP, ou null si on ne sait pas
    public function locate(?string $ip): ?array
    {
        // Adresses locales ou privées : rien à localiser
        if (! $ip || ! filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
            return null;
        }

        try {
            $r = Http::timeout(3)->get("http://ip-api.com/json/{$ip}", [
                'fields' => 'status,country,city,lat,lon',
                'lang' => 'fr',
            ]);
        } catch (\Throwable) {
            return null;
        }

        return ($r->ok() && $r->json('status') === 'success') ? $r->json() : null;
    }
}
