<?php

namespace Tests\Feature\Reservation;

use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Reservation;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AnnulerReservationTest extends TestCase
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
    }

    private function reservation(StatutReservation $statut, string $debut): Reservation
    {
        return Reservation::create([
            'date_debut' => $debut,
            'date_fin' => $debut,
            'nombre_jours' => 1,
            'prix_total' => 20,
            'taux_commission' => 15,
            'montant_commission' => 3,
            'statut' => $statut,
            'date_reponse' => $statut === StatutReservation::Acceptee ? now() : null,
            'date_limite_reponse' => now()->addDay(),
            'delai_annulation_heures' => 24,
            'id_emprunteur' => $this->emprunteur->id_utilisateur,
            'id_annonce' => $this->annonce->id_annonce,
        ]);
    }

    private function annuler(Reservation $reservation, Utilisateur $auteur)
    {
        return $this->actingAs($auteur)->postJson("/api/v1/reservations/{$reservation->id_reservation}/annuler");
    }

    public function test_l_emprunteur_annule_gratuitement_avant_acceptation(): void
    {
        $reservation = $this->reservation(StatutReservation::EnAttente, today()->addDays(5)->toDateString());

        $this->annuler($reservation, $this->emprunteur)
            ->assertOk()
            ->assertJsonPath('consequence', 'gratuite')
            ->assertJsonPath('data.statut', 'annulee')
            ->assertJsonPath('data.annulee_par', 'emprunteur')
            ->assertJsonPath('data.remboursement_automatique', false);

        $this->assertDatabaseCount('litige', 0);
        $this->assertDatabaseHas('notification', ['id_utilisateur' => $this->proprietaire->id_utilisateur, 'type' => 'reservation_annulee']);
    }

    public function test_apres_acceptation_plus_de_24_h_avant_la_remise_remboursement_automatique(): void
    {
        $this->travelTo(today()->setTime(10, 0));
        // Remise dans 3 jours : la veille a 00:00 est encore loin.
        $reservation = $this->reservation(StatutReservation::Acceptee, today()->addDays(3)->toDateString());

        $this->annuler($reservation, $this->emprunteur)
            ->assertOk()
            ->assertJsonPath('consequence', 'remboursement')
            ->assertJsonPath('data.remboursement_automatique', true)
            ->assertJsonPath('data.litige_ouvert', false);

        $this->assertDatabaseCount('litige', 0);
    }

    public function test_seuil_veille_de_la_remise_a_minuit(): void
    {
        $remise = today()->addDays(2);

        // Une seconde avant la veille a 00:00 : remboursement.
        $this->travelTo($remise->copy()->subDay()->startOfDay()->subSecond());
        $this->annuler($this->reservation(StatutReservation::Acceptee, $remise->toDateString()), $this->emprunteur)
            ->assertJsonPath('consequence', 'remboursement');

        // A la veille 00:00 pile : litige.
        $this->travelTo($remise->copy()->subDay()->startOfDay());
        $this->annuler($this->reservation(StatutReservation::Acceptee, $remise->toDateString()), $this->emprunteur)
            ->assertJsonPath('consequence', 'litige');
    }

    public function test_apres_acceptation_moins_de_24_h_avant_la_remise_litige(): void
    {
        $reservation = $this->reservation(StatutReservation::Acceptee, today()->addDay()->toDateString());

        $this->annuler($reservation, $this->emprunteur)
            ->assertOk()
            ->assertJsonPath('consequence', 'litige')
            ->assertJsonPath('data.litige_ouvert', true)
            ->assertJsonPath('data.remboursement_automatique', false);

        $this->assertDatabaseHas('litige', [
            'id_reservation' => $reservation->id_reservation,
            'id_demandeur' => $this->emprunteur->id_utilisateur,
            'statut' => 'ouvert',
        ]);
    }

    public function test_le_proprietaire_qui_annule_avant_acceptation_refuse_la_demande(): void
    {
        $reservation = $this->reservation(StatutReservation::EnAttente, today()->addDays(5)->toDateString());

        $this->annuler($reservation, $this->proprietaire)
            ->assertOk()
            ->assertJsonPath('consequence', 'refus')
            ->assertJsonPath('data.statut', 'refusee');
    }

    public function test_le_proprietaire_qui_annule_apres_acceptation_ouvre_un_litige(): void
    {
        $reservation = $this->reservation(StatutReservation::Acceptee, today()->addDays(10)->toDateString());

        $this->annuler($reservation, $this->proprietaire)
            ->assertOk()
            ->assertJsonPath('consequence', 'litige')
            ->assertJsonPath('data.annulee_par', 'proprietaire');

        $this->assertDatabaseHas('litige', [
            'id_reservation' => $reservation->id_reservation,
            'id_demandeur' => $this->proprietaire->id_utilisateur,
        ]);
        $this->assertDatabaseHas('notification', ['id_utilisateur' => $this->emprunteur->id_utilisateur, 'type' => 'litige_ouvert', 'lien' => '/mes-reservations']);
    }

    public function test_un_tiers_ne_peut_pas_annuler(): void
    {
        $reservation = $this->reservation(StatutReservation::EnAttente, today()->addDays(5)->toDateString());

        $this->annuler($reservation, Utilisateur::factory()->create())->assertForbidden();
    }

    public function test_une_reservation_terminee_ne_peut_plus_etre_annulee(): void
    {
        $reservation = $this->reservation(StatutReservation::Terminee, today()->subDays(5)->toDateString());

        $this->annuler($reservation, $this->emprunteur)->assertJsonValidationErrors('reservation');
    }

    public function test_une_annulation_libere_les_dates(): void
    {
        $reservation = $this->reservation(StatutReservation::Acceptee, today()->addDays(5)->toDateString());

        $this->annuler($reservation, $this->emprunteur)->assertOk();

        $this->getJson("/api/v1/annonces/{$this->annonce->id_annonce}/disponibilites")
            ->assertOk()
            ->assertJsonCount(0, 'reservees');
    }
}
