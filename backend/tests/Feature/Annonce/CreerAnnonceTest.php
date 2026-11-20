<?php

namespace Tests\Feature\Annonce;

use App\Models\Categorie;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CreerAnnonceTest extends TestCase
{
    use RefreshDatabase;

    private function creerCategorie(): Categorie
    {
        return Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
    }

    public function test_creation_annonce_location_par_un_utilisateur_authentifie(): void
    {
        $utilisateur = Utilisateur::factory()->verifie()->create();
        $categorie = $this->creerCategorie();

        $response = $this->actingAs($utilisateur)->postJson('/api/v1/annonces', [
            'titre' => 'Perceuse Bosch',
            'description' => 'Perceuse sans fil',
            'type_offre' => 'location',
            'prix_par_jour' => 15,
            'id_categorie' => $categorie->id_categorie,
        ]);

        $response->assertCreated();
        $response->assertJsonPath('data.statut', 'en_moderation');
        $response->assertJsonPath('data.prix_par_jour', '15.00');
    }

    public function test_creation_annonce_pret_force_le_prix_a_zero(): void
    {
        $utilisateur = Utilisateur::factory()->verifie()->create();
        $categorie = $this->creerCategorie();

        $response = $this->actingAs($utilisateur)->postJson('/api/v1/annonces', [
            'titre' => 'Tente de camping',
            'description' => 'Pretee gratuitement',
            'type_offre' => 'pret',
            'prix_par_jour' => 99,
            'id_categorie' => $categorie->id_categorie,
        ]);

        $response->assertCreated();
        $response->assertJsonPath('data.prix_par_jour', '0.00');
    }

    public function test_creation_sans_authentification_est_rejetee(): void
    {
        $categorie = $this->creerCategorie();

        $response = $this->postJson('/api/v1/annonces', [
            'titre' => 'Test',
            'description' => 'Test',
            'type_offre' => 'location',
            'prix_par_jour' => 10,
            'id_categorie' => $categorie->id_categorie,
        ]);

        $response->assertStatus(401);
    }

    public function test_categorie_manquante_est_rejetee(): void
    {
        $utilisateur = Utilisateur::factory()->verifie()->create();

        $response = $this->actingAs($utilisateur)->postJson('/api/v1/annonces', [
            'titre' => 'Test',
            'description' => 'Test',
            'type_offre' => 'location',
            'prix_par_jour' => 10,
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors('id_categorie');
    }

    public function test_creation_refusee_sans_identite_verifiee(): void
    {
        $utilisateur = Utilisateur::factory()->create();
        $categorie = $this->creerCategorie();

        $response = $this->actingAs($utilisateur)->postJson('/api/v1/annonces', [
            'titre' => 'Perceuse Bosch',
            'description' => 'Perceuse sans fil',
            'type_offre' => 'location',
            'prix_par_jour' => 15,
            'id_categorie' => $categorie->id_categorie,
        ]);

        $response->assertForbidden();
        $this->assertDatabaseCount('annonce', 0);
    }
}
