<?php

namespace Tests\Feature;

use App\Models\QrCode;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ProfileAndQrApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_update_profile_name_email_and_password(): void
    {
        $user = User::factory()->create([
            'name' => 'Jean Dupont',
            'email' => 'jean.dupont@example.com',
            'password' => Hash::make('AncienPass123!'),
        ]);

        $token = $user->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer '.$token)
            ->putJson('/api/profile', [
                'name' => 'Jean Dilan',
                'email' => 'jeandil@gmail.com',
                'current_password' => 'AncienPass123!',
                'password' => 'NouveauPass123!',
                'password_confirmation' => 'NouveauPass123!',
            ]);

        $response
            ->assertStatus(200)
            ->assertJsonPath('message', 'Profil mis à jour avec succès.')
            ->assertJsonPath('user.name', 'Jean Dilan')
            ->assertJsonPath('user.email', 'jeandil@gmail.com');

        $this->assertTrue(Hash::check('NouveauPass123!', $user->fresh()->password));
    }

    public function test_profile_update_rejects_duplicate_email_and_wrong_current_password_in_french(): void
    {
        $otherUser = User::factory()->create([
            'email' => 'pris@example.com',
        ]);

        $user = User::factory()->create([
            'email' => 'moi@example.com',
            'password' => Hash::make('BonPass123!'),
        ]);

        $token = $user->createToken('test-token')->plainTextToken;

        // Doublon d'e-mail -> 422 en français
        $this->withHeader('Authorization', 'Bearer '.$token)
            ->patchJson('/api/profile', [
                'email' => $otherUser->email,
            ])
            ->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'Cette adresse e-mail est déjà utilisée.');

        // Mauvais mot de passe actuel -> 422 en français
        $this->withHeader('Authorization', 'Bearer '.$token)
            ->putJson('/api/profile', [
                'current_password' => 'MauvaisPass123!',
                'password' => 'AutrePass123!',
                'password_confirmation' => 'AutrePass123!',
            ])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Le mot de passe actuel est incorrect.');
    }

    public function test_user_can_create_and_manage_own_qr_codes(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test-token')->plainTextToken;

        $createResponse = $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/qr', [
                'name' => 'Lien Site ScanTrack',
                'type' => 'url',
                'content' => 'https://scantrack.example.com',
                'max_scans' => 10,
            ]);

        $createResponse->assertStatus(201);
        $qrId = $createResponse->json('id');

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/qr')
            ->assertStatus(200)
            ->assertJsonCount(1);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson("/api/qr/{$qrId}")
            ->assertStatus(200)
            ->assertJsonPath('id', $qrId);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->patchJson("/api/qr/{$qrId}", [
                'max_scans' => 25,
                'is_active' => false,
            ])
            ->assertStatus(200)
            ->assertJsonPath('max_scans', 25)
            ->assertJsonPath('is_active', false);
    }

    public function test_user_cannot_view_or_update_another_users_qr_code(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $qr = QrCode::create([
            'user_id' => $owner->id,
            'name' => 'QR Privé Propriétaire',
            'type' => 'text',
            'content' => 'Donnée confidentielle',
            'short_code' => 'PRV12345',
            'max_scans' => 5,
            'is_active' => true,
        ]);

        $intruderToken = $intruder->createToken('intruder-token')->plainTextToken;

        // Consultation du QR d'un autre utilisateur -> 404
        $this->withHeader('Authorization', 'Bearer '.$intruderToken)
            ->getJson("/api/qr/{$qr->id}")
            ->assertStatus(404);

        // Modification du QR d'un autre utilisateur -> 404
        $this->withHeader('Authorization', 'Bearer '.$intruderToken)
            ->patchJson("/api/qr/{$qr->id}", [
                'is_active' => false,
            ])
            ->assertStatus(404);
    }

    public function test_qr_creation_validates_url_and_returns_french_errors(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test-token')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/qr', [
                'name' => '',
                'type' => 'url',
                'content' => 'pas-une-url',
            ])
            ->assertStatus(422)
            ->assertJsonPath('errors.name.0', 'Le nom du QR code est obligatoire.')
            ->assertJsonPath('errors.content.0', 'Le contenu doit être une URL valide commençant par http:// ou https://.');
    }
}