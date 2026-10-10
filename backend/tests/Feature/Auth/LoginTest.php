<?php

namespace Tests\Feature\Auth;

use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_connexion_reussie_avec_les_bons_identifiants(): void
    {
        $utilisateur = Utilisateur::factory()->create([
            'email' => 'salma@example.com',
            'mot_de_passe' => Hash::make('Password123'),
        ]);

        $response = $this->postJson('/api/v1/login', [
            'email' => 'salma@example.com',
            'mot_de_passe' => 'Password123',
        ]);

        $response->assertOk();
        $response->assertJsonPath('data.email', 'salma@example.com');
        $this->assertAuthenticatedAs($utilisateur);
    }

    public function test_connexion_echoue_avec_un_mauvais_mot_de_passe(): void
    {
        Utilisateur::factory()->create([
            'email' => 'salma@example.com',
            'mot_de_passe' => Hash::make('Password123'),
        ]);

        $response = $this->postJson('/api/v1/login', [
            'email' => 'salma@example.com',
            'mot_de_passe' => 'MauvaisMotDePasse',
        ]);

        $response->assertStatus(422);
        $this->assertGuest();
    }

    public function test_compte_bloque_est_rejete(): void
    {
        Utilisateur::factory()->bloque()->create([
            'email' => 'salma@example.com',
            'mot_de_passe' => Hash::make('Password123'),
        ]);

        $response = $this->postJson('/api/v1/login', [
            'email' => 'salma@example.com',
            'mot_de_passe' => 'Password123',
        ]);

        $response->assertStatus(422);
        $this->assertGuest();
    }

    public function test_limite_de_debit_sur_la_connexion(): void
    {
        Utilisateur::factory()->create([
            'email' => 'salma@example.com',
            'mot_de_passe' => Hash::make('Password123'),
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/login', [
                'email' => 'salma@example.com',
                'mot_de_passe' => 'MauvaisMotDePasse',
            ]);
        }

        $response = $this->postJson('/api/v1/login', [
            'email' => 'salma@example.com',
            'mot_de_passe' => 'Password123',
        ]);

        $response->assertStatus(429);
    }
}
