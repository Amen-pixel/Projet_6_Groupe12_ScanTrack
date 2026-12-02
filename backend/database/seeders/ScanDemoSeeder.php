<?php

namespace Database\Seeders;

use App\Models\QrCode;
use App\Models\Scan;
use Illuminate\Database\Seeder;
use Faker\Factory as FakerFactory;

class ScanDemoSeeder extends Seeder
{
    /**
     * Génère des scans fictifs pour tester l'historique et les statistiques.
     * Les QR codes doivent déjà exister dans la base.
     */
    public function run(): void
    {
        $qrCodeIds = QrCode::query()->pluck('id')->all();

        if (empty($qrCodeIds)) {
            $this->command?->warn(
                'Aucun QR code trouvé. Crée d’abord au moins un QR code, puis relance ce seeder.'
            );
            return;
        }

        $faker = FakerFactory::create('fr_FR');

        $locations = [
            ['country' => 'Bénin', 'city' => 'Cotonou', 'latitude' => 6.3703, 'longitude' => 2.3912],
            ['country' => 'Bénin', 'city' => 'Abomey-Calavi', 'latitude' => 6.4485, 'longitude' => 2.3557],
            ['country' => 'Bénin', 'city' => 'Porto-Novo', 'latitude' => 6.4969, 'longitude' => 2.6289],
            ['country' => 'Bénin', 'city' => 'Parakou', 'latitude' => 9.3372, 'longitude' => 2.6303],
            ['country' => 'Togo', 'city' => 'Lomé', 'latitude' => 6.1375, 'longitude' => 1.2123],
            ['country' => 'Nigeria', 'city' => 'Lagos', 'latitude' => 6.5244, 'longitude' => 3.3792],
        ];

        $devices = ['Mobile', 'Desktop', 'Tablet'];

        for ($i = 0; $i < 50; $i++) {
            $location = $faker->randomElement($locations);

            Scan::create([
                'qr_code_id' => $faker->randomElement($qrCodeIds),
                'ip_address' => $faker->ipv4(),
                'country' => $location['country'],
                'city' => $location['city'],
                'latitude' => $location['latitude'],
                'longitude' => $location['longitude'],
                'device' => $faker->randomElement($devices),
                'user_agent' => $faker->userAgent(),
                'scanned_at' => now()
                    ->subDays(random_int(0, 30))
                    ->subMinutes(random_int(0, 1439)),
            ]);
        }

        $this->command?->info('50 scans fictifs ont été ajoutés.');
    }
}
