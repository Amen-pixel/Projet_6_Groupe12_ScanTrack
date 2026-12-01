<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_receive_token(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Jean Dupont',
            'email' => 'jean.dupont@example.com',
            'password' => 'MotDePasse123!',
            'password_confirmation' => 'MotDePasse123!',
        ]);

        $response
            ->assertStatus(201)
            ->assertJsonPath('message', 'Inscription réussie.')
            ->assertJsonPath('user.email', 'jean.dupont@example.com')
            ->assertJsonStructure(['message', 'user', 'token', 'token_type']);

        $this->assertDatabaseHas('users', [
            'email' => 'jean.dupont@example.com',
        ]);
    }

    public function test_register_returns_french_validation_errors_on_duplicate_email(): void
    {
        User::factory()->create([
            'email' => 'doublon@example.com',
        ]);

        $response = $this->postJson('/api/auth/register', [
            'name' => 'Test Doublon',
            'email' => 'doublon@example.com',
            'password' => 'MotDePasse123!',
            'password_confirmation' => 'MotDePasse123!',
        ]);

        $response
            ->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'Cette adresse e-mail est déjà utilisée.');
    }

    public function test_user_can_login_access_me_and_logout(): void
    {
        $user = User::factory()->create([
            'email' => 'jean.login@example.com',
            'password' => Hash::make('MotDePasse123!'),
        ]);

        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => 'jean.login@example.com',
            'password' => 'MotDePasse123!',
        ]);

        $loginResponse
            ->assertStatus(200)
            ->assertJsonPath('message', 'Connexion réussie.')
            ->assertJsonStructure(['token']);

        $token = $loginResponse->json('token');

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/auth/me')
            ->assertStatus(200)
            ->assertJsonPath('authenticated', true)
            ->assertJsonPath('user.id', $user->id);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/auth/logout')
            ->assertStatus(200)
            ->assertJsonPath('message', 'Déconnexion réussie.');

        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/auth/me')
            ->assertStatus(401);
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        User::factory()->create([
            'email' => 'jean.wrong@example.com',
            'password' => Hash::make('BonMotDePasse123!'),
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'jean.wrong@example.com',
            'password' => 'MauvaisMotDePasse123!',
        ])
            ->assertStatus(401)
            ->assertJsonPath('message', 'Identifiants incorrects.');
    }

    public function test_login_is_throttled_after_five_attempts(): void
    {
        for ($i = 1; $i <= 5; $i++) {
            $this->postJson('/api/auth/login', [
                'email' => 'throttle.test@example.com',
                'password' => 'MauvaisMotDePasse123!',
            ])->assertStatus(401);
        }

        $this->postJson('/api/auth/login', [
            'email' => 'throttle.test@example.com',
            'password' => 'MauvaisMotDePasse123!',
        ])
            ->assertStatus(429)
            ->assertJsonPath('message', 'Trop de tentatives de connexion. Veuillez réessayer dans une minute.');
    }
}