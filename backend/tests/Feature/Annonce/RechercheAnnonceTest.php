<?php

namespace Tests\Feature\Annonce;

use App\Enums\StatutAnnonce;
use App\Enums\TypeCompte;
use App\Enums\TypeOffre;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\SecteurActivite;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RechercheAnnonceTest extends TestCase
{
    use RefreshDatabase;

    private function creerAnnonce(Utilisateur $proprietaire, Categorie $categorie, array $surcharges = []): Annonce
    {
        return Annonce::create(array_merge([
            'titre' => 'Annonce',
            'description' => 'Description',
            'type_offre' => TypeOffre::Location,
            'prix_par_jour' => 10,
            'statut' => StatutAnnonce::EnModeration,
            'id_proprietaire' => $proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ], $surcharges));
    }

    public function test_la_recherche_ne_retourne_que_les_annonces_publiees(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);

        $this->creerAnnonce($proprietaire, $categorie, ['statut' => StatutAnnonce::EnModeration]);
        $publiee = $this->creerAnnonce($proprietaire, $categorie, ['statut' => StatutAnnonce::Publiee]);

        $response = $this->getJson('/api/v1/annonces');

        $response->assertOk();
        $response->assertJsonCount(1, 'data');
        $response->assertJsonPath('data.0.id', $publiee->id_annonce);
    }

    public function test_la_recherche_filtre_par_categorie(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $categorieA = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $categorieB = Categorie::create(['nom' => 'Mode', 'slug' => 'mode', 'icone' => null]);

        $this->creerAnnonce($proprietaire, $categorieA, ['statut' => StatutAnnonce::Publiee]);
        $this->creerAnnonce($proprietaire, $categorieB, ['statut' => StatutAnnonce::Publiee]);

        $response = $this->getJson("/api/v1/annonces?id_categorie={$categorieA->id_categorie}");

        $response->assertOk();
        $response->assertJsonCount(1, 'data');
        $response->assertJsonPath('data.0.categorie.id', $categorieA->id_categorie);
    }

    public function test_la_recherche_filtre_par_distance(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);

        // Casablanca
        $proche = $this->creerAnnonce($proprietaire, $categorie, [
            'statut' => StatutAnnonce::Publiee,
            'latitude' => 33.5731,
            'longitude' => -7.5898,
        ]);

        // Marrakech (~240km de Casablanca)
        $this->creerAnnonce($proprietaire, $categorie, [
            'statut' => StatutAnnonce::Publiee,
            'latitude' => 31.6295,
            'longitude' => -7.9811,
        ]);

        $response = $this->getJson('/api/v1/annonces?latitude=33.5892&longitude=-7.6036&rayon_km=50');

        $response->assertOk();
        $response->assertJsonCount(1, 'data');
        $response->assertJsonPath('data.0.id', $proche->id_annonce);
    }

    public function test_detail_annonce_non_publiee_est_404_pour_un_visiteur(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $annonce = $this->creerAnnonce($proprietaire, $categorie, ['statut' => StatutAnnonce::EnModeration]);

        $response = $this->getJson("/api/v1/annonces/{$annonce->id_annonce}");

        $response->assertStatus(404);
    }

    public function test_detail_annonce_non_publiee_visible_par_le_proprietaire(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $annonce = $this->creerAnnonce($proprietaire, $categorie, ['statut' => StatutAnnonce::EnModeration]);

        $response = $this->actingAs($proprietaire)->getJson("/api/v1/annonces/{$annonce->id_annonce}");

        $response->assertOk();
    }

    public function test_mes_annonces_retourne_toutes_les_annonces_du_proprietaire(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);

        $this->creerAnnonce($proprietaire, $categorie, ['statut' => StatutAnnonce::EnModeration]);
        $this->creerAnnonce($proprietaire, $categorie, ['statut' => StatutAnnonce::Publiee]);

        $response = $this->actingAs($proprietaire)->getJson('/api/v1/mes-annonces');

        $response->assertOk();
        $response->assertJsonCount(2, 'data');
    }

    public function test_la_recherche_filtre_par_secteur_du_proprietaire(): void
    {
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $btp = SecteurActivite::create(['nom' => 'BTP', 'slug' => 'btp']);
        $professionnel = Utilisateur::factory()->create(['type_compte' => TypeCompte::Professionnel, 'id_secteur' => $btp->id_secteur]);
        $particulier = Utilisateur::factory()->create();

        $annoncePro = $this->creerAnnonce($professionnel, $categorie, ['statut' => StatutAnnonce::Publiee]);
        $this->creerAnnonce($particulier, $categorie, ['statut' => StatutAnnonce::Publiee]);

        $response = $this->getJson('/api/v1/annonces?id_secteur='.$btp->id_secteur);

        $response->assertOk();
        $response->assertJsonCount(1, 'data');
        $response->assertJsonPath('data.0.id', $annoncePro->id_annonce);
    }

    public function test_liste_des_secteurs(): void
    {
        SecteurActivite::create(['nom' => 'Autre', 'slug' => 'autre']);
        SecteurActivite::create(['nom' => 'BTP', 'slug' => 'btp']);

        $this->getJson('/api/v1/secteurs')
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'btp')
            ->assertJsonPath('data.1.slug', 'autre');
    }
}
