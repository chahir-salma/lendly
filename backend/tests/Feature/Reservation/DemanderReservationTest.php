<?php

namespace Tests\Feature\Reservation;

use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Enums\TypeOffre;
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
            'type_offre' => TypeOffre::Location,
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
            'id_emprunteur' => Utilisateur::factory()->verifie()->create()->id_utilisateur,
            'id_annonce' => $this->annonce->id_annonce,
        ]);
    }

    public function test_demande_valide_avec_prix_et_commission_figes(): void
    {
        // Du J+2 au J+4 : 3 jours inclus x 20 DH = 60 DH, commission 15 % = 9 DH.
        $response = $this->demander($this->emprunteur, 2, 4);

        $response->assertCreated();
        $response->assertJsonPath('data.statut', 'en_attente');
        $response->assertJsonPath('data.nombre_jours', 3);
        $response->assertJsonPath('data.prix_total', '60.00');
        $response->assertJsonPath('data.taux_commission', '15.00');
        $response->assertJsonPath('data.montant_commission', '9.00');
        $this->assertNotNull($response->json('data.date_limite_reponse'));
    }

    public function test_une_journee_compte_pour_un_jour(): void
    {
        $this->demander($this->emprunteur, 5, 5)
            ->assertCreated()
            ->assertJsonPath('data.nombre_jours', 1)
            ->assertJsonPath('data.prix_total', '20.00');
    }

    public function test_un_pret_est_gratuit_et_sans_commission(): void
    {
        $this->annonce->update(['type_offre' => TypeOffre::Pret, 'prix_par_jour' => 0]);

        $this->demander($this->emprunteur, 2, 6)
            ->assertCreated()
            ->assertJsonPath('data.prix_total', '0.00')
            ->assertJsonPath('data.montant_commission', '0.00');
    }

    public function test_le_taux_vient_de_la_table_parametre_et_reste_fige(): void
    {
        Parametre::where('cle', 'taux_commission')->update(['valeur' => '10']);
        $reservation = $this->demander($this->emprunteur, 2, 4)->assertCreated()->json('data');
        $this->assertSame('10.00', $reservation['taux_commission']);
        $this->assertSame('6.00', $reservation['montant_commission']);

        // Changer le taux ensuite ne modifie pas la reservation deja creee.
        Parametre::where('cle', 'taux_commission')->update(['valeur' => '25']);
        $this->assertEquals(10, Reservation::find($reservation['id'])->taux_commission);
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
