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
            'wifi sans mot de passe' => [['type' => 'wifi', 'ssid' => 'Public', 'security' => 'nopass']],
            'vcard' => [['type' => 'vcard', 'first_name' => 'Codjo', 'last_name' => 'Donan', 'phone' => '+22997000000', 'email' => 'c@d.com']],
        ];
    }

    /** @dataProvider qrValides */
    public function test_creation_de_chaque_type(array $payload): void
    {
        $this->connecte();

        $reponse = $this->postJson('/api/qr', ['name' => 'Test'] + $payload)
            ->assertCreated()
            ->assertJsonPath('type', $payload['type'])
            ->assertJsonPath('scan_count', 0);

        $this->assertSame(8, strlen($reponse->json('short_code')));
        $this->assertDatabaseHas('qr_codes', ['type' => $payload['type']]);
    }

    public function test_les_champs_des_types_complexes_sont_gardes_en_json(): void
    {
        $this->connecte();

        $reponse = $this->postJson('/api/qr', [
            'name' => 'Wifi maison', 'type' => 'wifi',
            'ssid' => 'MonWifi', 'password' => 'secret123', 'security' => 'WPA',
        ])->assertCreated();

        $contenu = json_decode($reponse->json('content'), true);
        $this->assertSame('MonWifi', $contenu['ssid']);
        $this->assertSame('WPA', $contenu['security']);
    }

    public function test_deux_qr_ont_deux_codes_courts_differents(): void
    {
        $this->connecte();

        $codes = [];
        for ($i = 0; $i < 5; $i++) {
            $codes[] = $this->postJson('/api/qr', [
                'name' => "QR $i", 'type' => 'text', 'content' => "Texte $i",
            ])->assertCreated()->json('short_code');
        }

        $this->assertCount(5, array_unique($codes));
    }

    public function test_couleurs_personnalisees_enregistrees(): void
    {
        $this->connecte();

        $this->postJson('/api/qr', [
            'name' => 'Colore', 'type' => 'text', 'content' => 'Salut',
            'foreground_color' => '#112233', 'background_color' => '#FFEEDD',
        ])->assertCreated()
            ->assertJsonPath('foreground_color', '#112233')
            ->assertJsonPath('background_color', '#FFEEDD');
    }

    public function test_couleurs_par_defaut(): void
    {
        $this->connecte();

        $this->postJson('/api/qr', ['name' => 'Simple', 'type' => 'text', 'content' => 'Salut'])
            ->assertCreated()
            ->assertJsonPath('foreground_color', '#000000')
            ->assertJsonPath('background_color', '#FFFFFF');
}
        // ---------- Validation : tout ce qui doit être refusé ----------

    public static function qrInvalides(): array
    {
        return [
            'url sans protocole' => [['type' => 'url', 'content' => 'abc'], 'content'],
            'url vide' => [['type' => 'url'], 'content'],
            'texte vide' => [['type' => 'text'], 'content'],
            'email invalide' => [['type' => 'email', 'to' => 'pas-un-email'], 'to'],
            'email sans destinataire' => [['type' => 'email'], 'to'],
            'sms sans telephone' => [['type' => 'sms', 'message' => 'Salut'], 'phone'],
            'wifi sans nom' => [['type' => 'wifi', 'security' => 'WPA'], 'ssid'],
            'wifi securite inconnue' => [['type' => 'wifi', 'ssid' => 'X', 'security' => 'ABC'], 'security'],
            'vcard sans prenom' => [['type' => 'vcard', 'phone' => '123'], 'first_name'],
            'vcard email invalide' => [['type' => 'vcard', 'first_name' => 'A', 'email' => 'nope'], 'email'],
            'type inconnu' => [['type' => 'robot', 'content' => 'x'], 'type'],
            'couleur invalide' => [['type' => 'text', 'content' => 'x', 'foreground_color' => 'rouge'], 'foreground_color'],
            'couleur sans diese' => [['type' => 'text', 'content' => 'x', 'background_color' => 'FFFFFF'], 'background_color'],
            'limite de scans nulle' => [['type' => 'text', 'content' => 'x', 'max_scans' => 0], 'max_scans'],
            'limite de scans texte' => [['type' => 'text', 'content' => 'x', 'max_scans' => 'beaucoup'], 'max_scans'],
            'logo qui n est pas une image' => [['type' => 'text', 'content' => 'x', 'logo' => 'bonjour'], 'logo'],
            'forme inconnue' => [['type' => 'text', 'content' => 'x', 'style' => ['dots' => 'triangle']], 'style.dots'],
        ];
    }

    /** @dataProvider qrInvalides */
    public function test_donnees_invalides_refusees(array $payload, string $champEnErreur): void
    {
        $this->connecte();

        $this->postJson('/api/qr', ['name' => 'Test'] + $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors($champEnErreur);

        $this->assertDatabaseCount('qr_codes', 0);
    }

    public function test_nom_obligatoire(): void
    {
        $this->connecte();

        $this->postJson('/api/qr', ['type' => 'text', 'content' => 'x'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('name');
    }

    public function test_visiteur_non_connecte_refuse(): void
    {
        $this->postJson('/api/qr', ['name' => 'X', 'type' => 'text', 'content' => 'x'])
            ->assertUnauthorized();
        $this->getJson('/api/qr')->assertUnauthorized();
    }

    // ---------- Liste, détail, modification ----------

    public function test_la_liste_ne_montre_que_mes_qr(): void
    {
        $moi = $this->connecte();
        $moi->qrCodes()->create(['name' => 'Le mien', 'type' => 'text', 'content' => 'a', 'short_code' => 'AAAAAAAA']);
        User::factory()->create()->qrCodes()->create(['name' => 'Autre', 'type' => 'text', 'content' => 'b', 'short_code' => 'BBBBBBBB']);

        $this->getJson('/api/qr')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.name', 'Le mien');
    }

    public function test_je_ne_peux_pas_voir_ni_modifier_le_qr_d_un_autre(): void
    {
        $this->connecte();
        $autre = User::factory()->create()->qrCodes()->create([
            'name' => 'Autre', 'type' => 'text', 'content' => 'b', 'short_code' => 'CCCCCCCC',
        ]);

        $this->getJson("/api/qr/{$autre->id}")->assertNotFound();
        $this->patchJson("/api/qr/{$autre->id}", ['name' => 'Pirate'])->assertNotFound();
        $this->assertDatabaseHas('qr_codes', ['id' => $autre->id, 'name' => 'Autre']);
    }

    public function test_modifier_le_nom_et_la_limite_de_scans(): void
    {
        $moi = $this->connecte();
        $qr = $moi->qrCodes()->create(['name' => 'Ancien', 'type' => 'text', 'content' => 'a', 'short_code' => 'DDDDDDDD']);

        $this->patchJson("/api/qr/{$qr->id}", ['name' => 'Nouveau', 'max_scans' => 10])
            ->assertOk()
            ->assertJsonPath('name', 'Nouveau')
            ->assertJsonPath('max_scans', 10);
    }

    public function test_modifier_le_contenu_d_un_qr_wifi_est_interdit(): void
    {
        $moi = $this->connecte();
        $qr = $moi->qrCodes()->create([
            'name' => 'Wifi', 'type' => 'wifi', 'content' => '{"ssid":"X","security":"WPA"}', 'short_code' => 'EEEEEEEE',
        ]);

        $this->patchJson("/api/qr/{$qr->id}", ['content' => 'autre chose'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('content');
    }

    public function test_modifier_avec_une_url_invalide_refuse(): void
    {
        $moi = $this->connecte();
        $qr = $moi->qrCodes()->create(['name' => 'Lien', 'type' => 'url', 'content' => 'https://a.com', 'short_code' => 'FFFFFFFF']);

        $this->patchJson("/api/qr/{$qr->id}", ['content' => 'abc'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('content');
    }

    public function test_desactiver_un_qr(): void
    {
        $moi = $this->connecte();
        $qr = $moi->qrCodes()->create(['name' => 'Lien', 'type' => 'url', 'content' => 'https://a.com', 'short_code' => 'GGGGGGGG']);

        $this->patchJson("/api/qr/{$qr->id}", ['is_active' => false])
            ->assertOk()
            ->assertJsonPath('is_active', false);
    }
}
