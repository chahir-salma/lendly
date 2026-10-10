<?php

namespace Tests\Feature\Auth;

use App\Models\Utilisateur;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class ForgotPasswordTest extends TestCase
{
    use RefreshDatabase;

    public function test_demande_de_reinitialisation_envoie_une_notification(): void
    {
        Notification::fake();

        $utilisateur = Utilisateur::factory()->create(['email' => 'salma@example.com']);

        $response = $this->postJson('/api/v1/forgot-password', ['email' => 'salma@example.com']);

        $response->assertOk();
        Notification::assertSentTo($utilisateur, ResetPassword::class);
    }

    public function test_reinitialisation_avec_un_bon_token_change_le_mot_de_passe(): void
    {
        $utilisateur = Utilisateur::factory()->create(['email' => 'salma@example.com']);
        $token = Password::createToken($utilisateur);

        $response = $this->postJson('/api/v1/reset-password', [
            'email' => 'salma@example.com',
            'token' => $token,
            'mot_de_passe' => 'NouveauPass123',
            'mot_de_passe_confirmation' => 'NouveauPass123',
        ]);

        $response->assertOk();

        $loginResponse = $this->postJson('/api/v1/login', [
            'email' => 'salma@example.com',
            'mot_de_passe' => 'NouveauPass123',
        ]);

        $loginResponse->assertOk();
    }

    public function test_reinitialisation_avec_un_mauvais_token_est_rejetee(): void
    {
        Utilisateur::factory()->create(['email' => 'salma@example.com']);

        $response = $this->postJson('/api/v1/reset-password', [
            'email' => 'salma@example.com',
            'token' => 'faux-token',
            'mot_de_passe' => 'NouveauPass123',
            'mot_de_passe_confirmation' => 'NouveauPass123',
        ]);

        $response->assertStatus(422);
    }
}
