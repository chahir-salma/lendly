<?php

namespace Tests\Feature\Disponibilite;

use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Disponibilite;
use App\Models\Reservation;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DisponibiliteTest extends TestCase
{
    use RefreshDatabase;

    private function creerAnnonce(Utilisateur $proprietaire, StatutAnnonce $statut = StatutAnnonce::Publiee): Annonce
    {
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);

        return Annonce::create([
            'titre' => 'Perceuse',
            'description' => 'Description',
            'prix_par_jour' => 10,
            'statut' => $statut,
            'id_proprietaire' => $proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
    }

    private function plage(Annonce $annonce, string $debut, string $fin): Disponibilite
    {
        return Disponibilite::create(['date_debut' => $debut, 'date_fin' => $fin, 'id_annonce' => $annonce->id_annonce]);
    }

    public function test_le_proprietaire_ajoute_une_plage(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);

        $response = $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/disponibilites", [
            'date_debut' => today()->addDays(2)->toDateString(),
            'date_fin' => today()->addDays(10)->toDateString(),
        ]);

        $response->assertCreated();
        $response->assertJsonPath('data.date_debut', today()->addDays(2)->toDateString());
        $this->assertDatabaseCount('disponibilite', 1);
    }

    public function test_un_autre_utilisateur_ne_peut_pas_ajouter_de_plage(): void
    {
        $annonce = $this->creerAnnonce(Utilisateur::factory()->create());

        $this->actingAs(Utilisateur::factory()->create())
            ->postJson("/api/v1/annonces/{$annonce->id_annonce}/disponibilites", [
                'date_debut' => today()->toDateString(),
                'date_fin' => today()->addDay()->toDateString(),
            ])
            ->assertForbidden();
    }

    public function test_une_plage_dans_le_passe_ou_inversee_est_refusee(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);
        $url = "/api/v1/annonces/{$annonce->id_annonce}/disponibilites";

        $this->actingAs($proprietaire)->postJson($url, [
            'date_debut' => today()->subDay()->toDateString(),
            'date_fin' => today()->addDay()->toDateString(),
        ])->assertJsonValidationErrors('date_debut');

        $this->actingAs($proprietaire)->postJson($url, [
            'date_debut' => today()->addDays(5)->toDateString(),
            'date_fin' => today()->addDays(3)->toDateString(),
        ])->assertJsonValidationErrors('date_fin');
    }

    public function test_une_plage_qui_chevauche_une_plage_existante_est_refusee(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);
        $this->plage($annonce, today()->addDays(5)->toDateString(), today()->addDays(10)->toDateString());

        $this->actingAs($proprietaire)->postJson("/api/v1/annonces/{$annonce->id_annonce}/disponibilites", [
            'date_debut' => today()->addDays(8)->toDateString(),
            'date_fin' => today()->addDays(12)->toDateString(),
        ])->assertJsonValidationErrors('date_debut');
    }

    public function test_la_liste_publique_ne_montre_que_les_plages_a_venir(): void
    {
        $annonce = $this->creerAnnonce(Utilisateur::factory()->create());
        $this->plage($annonce, today()->subDays(10)->toDateString(), today()->subDays(5)->toDateString());
        $aVenir = $this->plage($annonce, today()->addDays(3)->toDateString(), today()->addDays(6)->toDateString());

        $this->getJson("/api/v1/annonces/{$annonce->id_annonce}/disponibilites")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $aVenir->id_disponibilite);
    }

    public function test_les_plages_d_une_annonce_non_publiee_sont_cachees_aux_visiteurs(): void
    {
        $annonce = $this->creerAnnonce(Utilisateur::factory()->create(), StatutAnnonce::EnModeration);

        $this->getJson("/api/v1/annonces/{$annonce->id_annonce}/disponibilites")->assertNotFound();
    }

    public function test_le_proprietaire_supprime_une_plage_libre(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);
        $plage = $this->plage($annonce, today()->addDays(3)->toDateString(), today()->addDays(6)->toDateString());

        $this->actingAs($proprietaire)
            ->deleteJson("/api/v1/annonces/{$annonce->id_annonce}/disponibilites/{$plage->id_disponibilite}")
            ->assertNoContent();

        $this->assertDatabaseCount('disponibilite', 0);
    }

    public function test_une_plage_contenant_une_reservation_acceptee_ne_peut_pas_etre_supprimee(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $annonce = $this->creerAnnonce($proprietaire);
        $plage = $this->plage($annonce, today()->addDays(3)->toDateString(), today()->addDays(10)->toDateString());
        Reservation::create([
            'date_debut' => today()->addDays(4)->toDateString(),
            'date_fin' => today()->addDays(5)->toDateString(),
            'nombre_jours' => 2,
            'prix_total' => 20,
            'taux_commission' => 15,
            'montant_commission' => 3,
            'statut' => StatutReservation::Acceptee,
            'date_limite_reponse' => now()->addDay(),
            'delai_annulation_heures' => 24,
            'id_emprunteur' => Utilisateur::factory()->create()->id_utilisateur,
            'id_annonce' => $annonce->id_annonce,
        ]);

        $this->actingAs($proprietaire)
            ->deleteJson("/api/v1/annonces/{$annonce->id_annonce}/disponibilites/{$plage->id_disponibilite}")
            ->assertJsonValidationErrors('disponibilite');

        $this->assertDatabaseCount('disponibilite', 1);
    }
}
