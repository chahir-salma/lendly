<?php

namespace Tests\Feature\Annonce;

use App\Enums\StatutAnnonce;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModifierSupprimerAnnonceTest extends TestCase
{
    use RefreshDatabase;

    private function creerAnnonce(Utilisateur $proprietaire): Annonce
    {
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);

        return Annonce::create([
            'titre' => 'Perceuse',
            'description' => 'Description',
            'prix_par_jour' => 10,
            'statut' => StatutAnnonce::EnModeration,
            'id_proprietaire' => $proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
    }

    public function test_le_proprietaire_peut_modifier_son_annonce(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $response = $this->actingAs($proprietaire)->putJson("/api/v1/annonces/{$annonce->id_annonce}", [
            'prix_par_jour' => 25,
        ]);

        $response->assertOk();
        $response->assertJsonPath('data.prix_par_jour', '25.00');
    }

    public function test_un_autre_utilisateur_ne_peut_pas_modifier(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $autre = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $response = $this->actingAs($autre)->putJson("/api/v1/annonces/{$annonce->id_annonce}", [
            'prix_par_jour' => 999,
        ]);

        $response->assertStatus(403);
    }

    public function test_le_proprietaire_peut_supprimer_son_annonce(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $response = $this->actingAs($proprietaire)->deleteJson("/api/v1/annonces/{$annonce->id_annonce}");

        $response->assertNoContent();
        $this->assertDatabaseMissing('annonce', ['id_annonce' => $annonce->id_annonce]);
    }

    public function test_un_autre_utilisateur_ne_peut_pas_supprimer(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $autre = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $response = $this->actingAs($autre)->deleteJson("/api/v1/annonces/{$annonce->id_annonce}");

        $response->assertStatus(403);
        $this->assertDatabaseHas('annonce', ['id_annonce' => $annonce->id_annonce]);
    }

    public function test_modifier_une_annonce_publiee_la_repasse_en_moderation(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);
        $annonce->update(['statut' => StatutAnnonce::Publiee]);

        $response = $this->actingAs($proprietaire)->putJson("/api/v1/annonces/{$annonce->id_annonce}", [
            'titre' => 'Perceuse sans fil',
        ]);

        $response->assertOk();
        $response->assertJsonPath('data.statut', 'en_moderation');
    }

    public function test_modifier_une_annonce_refusee_la_repasse_en_moderation(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);
        $annonce->update(['statut' => StatutAnnonce::Refusee]);

        $this->actingAs($proprietaire)->putJson("/api/v1/annonces/{$annonce->id_annonce}", ['titre' => 'Autre titre'])
            ->assertOk()
            ->assertJsonPath('data.statut', 'en_moderation');
    }

    public function test_un_prix_nul_est_refuse_a_la_modification(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $this->actingAs($proprietaire)->putJson("/api/v1/annonces/{$annonce->id_annonce}", ['prix_par_jour' => 0])
            ->assertJsonValidationErrors('prix_par_jour');
    }
}
