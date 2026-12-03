<?php

namespace Database\Seeders;

use App\Models\QrCode;
use App\Models\Scan;
use Illuminate\Database\Seeder;

class ScanDemoSeeder extends Seeder
{
    // Fausses données pour tester l'historique et les statistiques (jamais en production)
    public function run(): void
    {
        $places = [
            ['Bénin', 'Cotonou', 6.37, 2.39], ['Bénin', 'Abomey-Calavi', 6.45, 2.35],
            ['Bénin', 'Porto-Novo', 6.50, 2.60], ['France', 'Paris', 48.85, 2.35],
            ['Togo', 'Lomé', 6.13, 1.22], ['Nigeria', 'Lagos', 6.52, 3.38],
        ];
        $qrs = QrCode::all();

        if ($qrs->isEmpty()) {
            $this->command?->warn("Aucun QR code : crées-en un d'abord.");

            return;
        }

        for ($i = 0; $i < 80; $i++) {
            [$country, $city, $lat, $lon] = $places[$i % count($places)];
            Scan::create([
                'qr_code_id' => $qrs[$i % $qrs->count()]->id,
                'ip_address' => '41.138.'.(($i * 3) % 255).'.'.(($i * 11) % 255),
                'country' => $country,
                'city' => $city,
                'latitude' => $lat,
                'longitude' => $lon,
                'device' => $i % 2 ? 'mobile' : 'desktop',
                'user_agent' => 'Seeder',
                'scanned_at' => now()->subDays(intdiv($i, 4))->subMinutes($i * 7),
            ]);
        }
    }
}
