<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QrCodeTest extends TestCase
{
    use RefreshDatabase;

    private function connecte(): User
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'sanctum');

        return $user;
    }

    // Un QR valide de chaque type
    public static function qrValides(): array
    {
        return [
            'url' => [['type' => 'url', 'content' => 'https://example.com']],
            'texte' => [['type' => 'text', 'content' => 'Bonjour']],
            'email' => [['type' => 'email', 'to' => 'a@b.com', 'subject' => 'Salut', 'body' => 'Coucou']],
            'sms' => [['type' => 'sms', 'phone' => '+22997000000', 'message' => 'Bonjour']],
            'wifi' => [['type' => 'wifi', 'ssid' => 'MonWifi', 'password' => 'secret123', 'security' => 'WPA']],
            'wifi sans mot de passe' => [['type' => 'wifi', 'ssid' => 'Public', '
