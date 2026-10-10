<?php

namespace Tests\Feature\Auth;

use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LogoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_deconnexion_invalide_la_session(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $response = $this->actingAs($utilisateur)->postJson('/api/v1/logout');

        $response->assertNoContent();

        // Le middleware auth:sanctum a bascule le guard par defaut sur
        // "sanctum" pour cette requete (RequestGuard, memorise son
        // utilisateur resolu avant le logout) : on verifie explicitement
        // le guard "web", celui que le controleur deconnecte reellement.
        $this->assertGuest('web');
    }

    public function test_deconnexion_sans_session_est_rejetee(): void
    {
        $response = $this->postJson('/api/v1/logout');

        $response->assertStatus(401);
    }
}
