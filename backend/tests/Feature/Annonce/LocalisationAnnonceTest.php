<?php

namespace Tests\Feature\Annonce;

use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Reservation;
use App\Models\Utilisateur;
use App\Support\Localisation;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Confidentialite de la position : adresse et coordonnees exactes pour le
 * proprietaire, et pour les deux parties d'une reservation acceptee ;
 * coordonnees arrondies (~300 m) pour tous les autres.
 */
class LocalisationAnnonceTest extends TestCase
{
    use RefreshDatabase;

    private Utilisateur $proprietaire;

    private Annonce $annonce;

    protected function setUp(): void
    {
        parent::setUp();

        $this->proprietaire = Utilisateur::factory()->verifie()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $this->annonce = Annonce::create([
            'titre' => 'Perceuse',
            'description' => 'Description',
            'prix_par_jour' => 20,
            'ville' => 'Casablanca',
            'quartier' => 'Maarif',
            'adresse' => '12 rue des Jasmins',
            'latitude' => 33.5891234,
            'longitude' => -7.6312345,
            'statut' => StatutAnnonce::Publiee,
            'id_proprietaire' => $this->proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
    }

    private function reservation(StatutReservation $statut, Utilisateur $emprunteur): Reservation
    {
        return Reservation::create([
            'date_debut' => today()->addDays(3)->toDateString(),
            'date_fin' => today()->addDays(4)->toDateString(),
            'nombre_jours' => 2,
            'prix_total' => 40,
            'taux_commission' => 0,
            'montant_commission' => 0,
            'statut' => $statut,
            'date_limite_reponse' => now()->addDay(),
            'delai_annulation_heures' => 24,
            'id_emprunteur' => $emprunteur->id_utilisateur,
            'id_annonce' => $this->annonce->id_annonce,
        ]);
    }

    public function test_arrondi_a_environ_300_metres(): void
    {
        $this->assertEqualsWithDelta(33.588, Localisation::arrondir(33.5891234), 0.00001);
        $this->assertEqualsWithDelta(-7.632, Localisation::arrondir(-7.6312345), 0.00001);
        $this->assertNull(Localisation::arrondir(null));
    }

    public function test_un_visiteur_ne_voit_qu_une_position_arrondie_sans_adresse(): void
    {
        $response = $this->getJson("/api/v1/annonces/{$this->annonce->id_annonce}")->assertOk();

        $this->assertEqualsWithDelta(33.588, $response->json('data.latitude'), 0.00001);
        $this->assertEqualsWithDelta(-7.632, $response->json('data.longitude'), 0.00001);
        $response->assertJsonPath('data.position_exacte', false)
            ->assertJsonMissingPath('data.quartier')
            ->assertJsonMissingPath('data.adresse');
        $this->assertStringNotContainsString('Jasmins', $response->getContent());
        $this->assertStringNotContainsString('33.5891234', $response->getContent());
    }

    public function test_la_recherche_publique_arrondit_aussi(): void
    {
        $response = $this->getJson('/api/v1/annonces?latitude=33.58&longitude=-7.62&rayon_km=20')->assertOk();

        $this->assertStringNotContainsString('Jasmins', $response->getContent());
        $this->assertStringNotContainsString('33.5891234', $response->getContent());
        // Distance arrondie au demi-kilometre.
        $distance = $response->json('data.0.distance_km');
        $this->assertEquals(0.0, fmod($distance * 2, 1.0));
    }

    public function test_un_autre_membre_connecte_ne_voit_pas_l_adresse(): void
    {
        $this->actingAs(Utilisateur::factory()->verifie()->create())
            ->getJson("/api/v1/annonces/{$this->annonce->id_annonce}")
            ->assertOk()
            ->assertJsonMissingPath('data.adresse');
    }

    public function test_le_proprietaire_voit_la_position_et_l_adresse_exactes(): void
    {
        $this->actingAs($this->proprietaire)
            ->getJson("/api/v1/annonces/{$this->annonce->id_annonce}")
            ->assertOk()
            ->assertJsonPath('data.position_exacte', true)
            ->assertJsonPath('data.latitude', '33.5891234')
            ->assertJsonPath('data.quartier', 'Maarif')
            ->assertJsonPath('data.adresse', '12 rue des Jasmins');
    }

    public function test_l_adresse_se_saisit_a_la_creation_et_reste_facultative(): void
    {
        $this->actingAs($this->proprietaire);
        $categorie = Categorie::firstOrFail();

        $this->postJson('/api/v1/annonces', [
            'titre' => 'Tente',
            'description' => 'Tente 4 places',
            'prix_par_jour' => 50,
            'ville' => 'Rabat',
            'quartier' => 'Agdal',
            'adresse' => '3 avenue de France',
            'latitude' => 34.0,
            'longitude' => -6.85,
            'id_categorie' => $categorie->id_categorie,
        ])->assertCreated()->assertJsonPath('data.adresse', '3 avenue de France');

        // Sans position ni adresse : l'annonce fonctionne toujours.
        $this->postJson('/api/v1/annonces', [
            'titre' => 'Velo',
            'description' => 'Velo de ville',
            'prix_par_jour' => 30,
            'id_categorie' => $categorie->id_categorie,
        ])->assertCreated()->assertJsonPath('data.latitude', null)->assertJsonPath('data.adresse', null);
    }

    public function test_latitude_sans_longitude_refusee(): void
    {
        $this->actingAs($this->proprietaire)
            ->putJson("/api/v1/annonces/{$this->annonce->id_annonce}", ['latitude' => 34.0])
            ->assertJsonValidationErrors('longitude');
    }

    public function test_modifier_le_titre_ne_touche_pas_a_la_position(): void
    {
        $this->actingAs($this->proprietaire)
            ->putJson("/api/v1/annonces/{$this->annonce->id_annonce}", ['titre' => 'Perceuse Bosch'])
            ->assertOk()
            ->assertJsonPath('data.latitude', '33.5891234')
            ->assertJsonPath('data.adresse', '12 rue des Jasmins');
    }

    public function test_le_proprietaire_peut_retirer_la_position(): void
    {
        $this->actingAs($this->proprietaire)
            ->putJson("/api/v1/annonces/{$this->annonce->id_annonce}", ['latitude' => null, 'longitude' => null, 'adresse' => null])
            ->assertOk()
            ->assertJsonPath('data.latitude', null)
            ->assertJsonPath('data.adresse', null);
    }

    public function test_l_emprunteur_d_une_reservation_acceptee_recoit_l_adresse(): void
    {
        $emprunteur = Utilisateur::factory()->verifie()->create();
        $this->reservation(StatutReservation::Acceptee, $emprunteur);

        $this->actingAs($emprunteur)->getJson('/api/v1/mes-reservations')
            ->assertOk()
            ->assertJsonPath('data.0.adresse_remise.adresse', '12 rue des Jasmins')
            ->assertJsonPath('data.0.adresse_remise.quartier', 'Maarif')
            ->assertJsonPath('data.0.adresse_remise.latitude', '33.5891234');
    }

    public function test_pas_d_adresse_avant_acceptation_ni_apres_refus(): void
    {
        $emprunteur = Utilisateur::factory()->verifie()->create();
        $this->reservation(StatutReservation::EnAttente, $emprunteur);
        $this->reservation(StatutReservation::Refusee, $emprunteur);

        $response = $this->actingAs($emprunteur)->getJson('/api/v1/mes-reservations')->assertOk();

        $response->assertJsonMissingPath('data.0.adresse_remise')->assertJsonMissingPath('data.1.adresse_remise');
        $this->assertStringNotContainsString('Jasmins', $response->getContent());
    }

    public function test_l_acceptation_renvoie_l_adresse_au_proprietaire(): void
    {
        $emprunteur = Utilisateur::factory()->verifie()->create();
        $demande = $this->reservation(StatutReservation::EnAttente, $emprunteur);

        $this->actingAs($this->proprietaire)
            ->postJson("/api/v1/reservations/{$demande->id_reservation}/accepter")
            ->assertOk()
            ->assertJsonPath('data.adresse_remise.adresse', '12 rue des Jasmins');
    }
}
