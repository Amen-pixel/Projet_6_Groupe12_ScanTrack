<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\QrCode;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoQrCodeSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrCreate(
            ['email' => 'demo@scantrack.test'],
            [
                'name' => 'Utilisateur Démo',
                'password' => Hash::make('ScanTrack123!'),
            ]
        );

        QrCode::firstOrCreate(
            ['short_code' => 'SCANDEMO01'],
            [
                'user_id' => $user->id,
                'name' => 'QR Code de démonstration',
                'type' => 'url',
                'content' => 'https://example.com',
                'max_scans' => 1000,
                'scan_count' => 0,
                'is_active' => true,
                'foreground_color' => '#000000',
                'background_color' => '#FFFFFF',
            ]
        );

        $this->command->info('Utilisateur et QR code de démonstration créés.');
    }
}
