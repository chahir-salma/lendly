<?php

namespace Tests\Feature\Reservation;

use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Disponibilite;
use App\Models\Parametre;
use App\Models\Reservation;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemanderReservationTest extends TestCase
{
    use RefreshDatabase;

    private Utilisateur $proprietaire;

    private Utilisateur $emprunteur;

    private Annonce $annonce;

    protected function setUp(): void
    {
        parent::setUp();

        $this->proprietaire = Utilisateur::factory()->verifie()->create();
        $this->emprunteur = Utilisateur::factory()->verifie()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $this->annonce = Annonce::create([
            'titre' => 'Perceuse',
            'description' => 'Description',
            'prix_par_jour' => 20,
            'statut' => StatutAnnonce::Publiee,
            'id_proprietaire' => $this->proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
        // Disponible de J+1 a J+30.
        Disponibilite::create([
            'date_debut' => $this->jour(1),
            'date_fin' => $this->jour(30),
            'id_annonce' => $this->annonce->id_annonce,
        ]);
    }

    private function jour(int $decalage): string
    {
        return today()->addDays($decalage)->toDateString();
    }

    private function demander(Utilisateur $utilisateur, int $debut, int $fin, ?Annonce $annonce = null)
    {
        $annonce ??= $this->annonce;

        return $this->actingAs($utilisateur)->postJson("/api/v1/annonces/{$annonce->id_annonce}/reservations", [
            'date_debut' => $this->jour($debut),
            'date_fin' => $this->jour($fin),
        ]);
    }

    private function reservationAcceptee(int $debut, int $fin): Reservation
    {
        return Reservation::create([
            'date_debut' => $this->jour($debut),
            'date_fin' => $this->jour($fin),
            'nombre_jours' => $fin - $debut + 1,
            'prix_total' => 0,
            'taux_commission' => 15,
            'montant_commission' => 0,
            'statut' => StatutReservation::Acceptee,
            'date_limite_reponse' => now()->addDay(),
            'delai_annulation_heures' => 24,
            'id_emprunteur' => Utilisateur::factory()->verifie()->create()->id_utilisateur,
            'id_annonce' => $this->annonce->id_annonce,
        ]);
    }

    public function test_demande_valide_avec_estimation_de_commission(): void
    {
        // Offre de lancement epuisee : estimation au taux normal.
        Parametre::where('cle', 'reservations_sans_commission')->update(['valeur' => '0']);

        // Du J+2 au J+4 : 3 jours inclus x 20 DH = 60 DH, commission 15 % = 9 DH.
        $response = $this->demander($this->emprunteur, 2, 4);

        $response->assertCreated();
        $response->assertJsonPath('data.statut', 'en_attente');
        $response->assertJsonPath('data.nombre_jours', 3);
        $response->assertJsonPath('data.prix_total', '60.00');
        $response->assertJsonPath('data.taux_commission', '15.00');
        $response->assertJsonPath('data.montant_commission', '9.00');
        $response->assertJsonPath('data.commission_estimee', true);
        $this->assertNotNull($response->json('data.date_limite_reponse'));
    }

    public function test_estimation_offerte_pendant_l_offre_de_lancement(): void
    {
        $this->demander($this->emprunteur, 2, 4)
            ->assertCreated()
            ->assertJsonPath('data.montant_commission', '0.00')
            ->assertJsonPath('data.commission_offerte', true);
    }

    public function test_une_journee_compte_pour_un_jour(): void
    {
        $this->demander($this->emprunteur, 5, 5)
            ->assertCreated()
            ->assertJsonPath('data.nombre_jours', 1)
            ->assertJsonPath('data.prix_total', '20.00');
    }

    public function test_le_proprietaire_est_notifie(): void
    {
        $this->demander($this->emprunteur, 2, 4)->assertCreated();

        $this->assertDatabaseHas('notification', [
            'id_utilisateur' => $this->proprietaire->id_utilisateur,
            'type' => 'reservation_demandee',
        ]);
    }

    public function test_identite_non_verifiee_refusee(): void
    {
        $nonVerifie = Utilisateur::factory()->create();

        $this->demander($nonVerifie, 2, 4)->assertForbidden();
        $this->assertDatabaseCount('reservation', 0);
    }

    public function test_le_proprietaire_ne_reserve_pas_sa_propre_annonce(): void
    {
        $this->demander($this->proprietaire, 2, 4)->assertForbidden();
    }

    public function test_une_annonce_non_publiee_ne_peut_pas_etre_reservee(): void
    {
        $this->annonce->update(['statut' => StatutAnnonce::EnModeration]);

        $this->demander($this->emprunteur, 2, 4)->assertNotFound();
    }

    public function test_des_dates_hors_disponibilite_sont_refusees(): void
    {
        // Deborde de la plage (J+1 a J+30).
        $this->demander($this->emprunteur, 25, 35)->assertJsonValidationErrors('date_debut');
    }

    public function test_une_periode_a_cheval_sur_deux_plages_est_refusee(): void
    {
        Disponibilite::create([
            'date_debut' => $this->jour(31),
            'date_fin' => $this->jour(40),
            'id_annonce' => $this->annonce->id_annonce,
        ]);

        $this->demander($this->emprunteur, 29, 32)->assertJsonValidationErrors('date_debut');
    }

    public function test_une_date_passee_est_refusee(): void
    {
        $this->demander($this->emprunteur, -1, 2)->assertJsonValidationErrors('date_debut');
    }

    public function test_chevauchement_avec_une_reservation_acceptee_refuse(): void
    {
        $this->reservationAcceptee(5, 8);

        $this->demander($this->emprunteur, 7, 10)->assertJsonValidationErrors('date_debut');
    }

    public function test_une_demande_en_attente_ne_bloque_pas_les_autres(): void
    {
        $demandeAutre = $this->reservationAcceptee(5, 8);
        $demandeAutre->update(['statut' => StatutReservation::EnAttente]);

        $this->demander($this->emprunteur, 6, 9)->assertCreated();
    }

    public function test_une_seule_demande_en_attente_par_emprunteur_et_par_annonce(): void
    {
        $this->demander($this->emprunteur, 2, 3)->assertCreated();

        $this->demander($this->emprunteur, 10, 12)->assertJsonValidationErrors('reservation');
    }

    public function test_mes_reservations_et_periodes_reservees(): void
    {
        $this->demander($this->emprunteur, 2, 3)->assertCreated();
        $this->reservationAcceptee(10, 12);

        $this->actingAs($this->emprunteur)->getJson('/api/v1/mes-reservations')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.annonce.titre', 'Perceuse');

        // Seules les reservations acceptees ou en cours grisent le calendrier.
        $this->getJson("/api/v1/annonces/{$this->annonce->id_annonce}/disponibilites")
            ->assertOk()
            ->assertJsonCount(1, 'reservees')
            ->assertJsonPath('reservees.0.date_debut', $this->jour(10));
    }
}
