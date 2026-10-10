<?php

namespace Tests\Feature\Auth;

use App\Models\Utilisateur;
use App\Models\Wallet;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegisterTest extends TestCase
{
    use RefreshDatabase;

    private function donneesValides(array $surcharges = []): array
    {
        return array_merge([
            'nom' => 'Chahir',
            'prenom' => 'Salma',
            'email' => 'salma@example.com',
            'telephone' => '0600000000',
            'mot_de_passe' => 'Password123',
            'mot_de_passe_confirmation' => 'Password123',
        ], $surcharges);
    }

    public function test_inscription_cree_un_utilisateur_et_son_wallet(): void
    {
        $response = $this->postJson('/api/v1/register', $this->donneesValides());

        $response->assertCreated();
        $response->assertJsonPath('data.email', 'salma@example.com');
        $response->assertJsonPath('data.statut_compte', 'actif');

        $utilisateur = Utilisateur::where('email', 'salma@example.com')->first();
        $this->assertNotNull($utilisateur);

        $wallet = Wallet::where('id_utilisateur', $utilisateur->id_utilisateur)->first();
        $this->assertNotNull($wallet);
        $this->assertEquals(0, $wallet->solde);
    }

    public function test_inscription_connecte_automatiquement_l_utilisateur(): void
    {
        $this->postJson('/api/v1/register', $this->donneesValides());

        $this->assertAuthenticated();
    }

    public function test_email_deja_utilise_est_rejete(): void
    {
        Utilisateur::factory()->create(['email' => 'salma@example.com']);

        $response = $this->postJson('/api/v1/register', $this->donneesValides());

        $response->assertStatus(422);
        $response->assertJsonValidationErrors('email');
    }

    public function test_mot_de_passe_faible_est_rejete(): void
    {
        $response = $this->postJson('/api/v1/register', $this->donneesValides([
            'mot_de_passe' => 'abc',
            'mot_de_passe_confirmation' => 'abc',
        ]));

        $response->assertStatus(422);
        $response->assertJsonValidationErrors('mot_de_passe');
    }

    public function test_limite_de_debit_sur_l_inscription(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/register', $this->donneesValides([
                'email' => "salma{$i}@example.com",
            ]));
        }

        $response = $this->postJson('/api/v1/register', $this->donneesValides([
            'email' => 'salma-trop@example.com',
        ]));

        $response->assertStatus(429);
    }
}
