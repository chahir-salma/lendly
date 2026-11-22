<?php

namespace Tests\Feature\Reservation;

use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Reservation;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class RepondreReservationTest extends TestCase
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
            'statut' => StatutAnnonce::Publiee,
            'id_proprietaire' => $this->proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
    }

    private function demande(int $debut, int $fin, StatutReservation $statut = StatutReservation::EnAttente, ?string $creee = null): Reservation
    {
        $reservation = Reservation::create([
            'date_debut' => today()->addDays($debut)->toDateString(),
            'date_fin' => today()->addDays($fin)->toDateString(),
            'nombre_jours' => $fin - $debut + 1,
            'prix_total' => 20 * ($fin - $debut + 1),
            'taux_commission' => 15,
            'montant_commission' => 3 * ($fin - $debut + 1),
            'statut' => $statut,
            'date_limite_reponse' => now()->addDay(),
            'delai_annulation_heures' => 24,
            'id_emprunteur' => Utilisateur::factory()->verifie()->create()->id_utilisateur,
            'id_annonce' => $this->annonce->id_annonce,
        ]);

        if ($creee !== null) {
            $reservation->forceFill(['date_creation' => $creee, 'date_limite_reponse' => Carbon::parse($creee)->addDay()])->save();
        }

        return $reservation->refresh();
    }

    private function accepter(Reservation $reservation, ?Utilisateur $utilisateur = null)
    {
        return $this->actingAs($utilisateur ?? $this->proprietaire)
            ->postJson("/api/v1/reservations/{$reservation->id_reservation}/accepter");
    }

    public function test_le_proprietaire_accepte_une_demande(): void
    {
        $demande = $this->demande(2, 4);

        $this->accepter($demande)->assertOk()->assertJsonPath('data.statut', 'acceptee');

        $demande->refresh();
        $this->assertSame(StatutReservation::Acceptee, $demande->statut);
        $this->assertNotNull($demande->date_reponse);
        $this->assertDatabaseHas('notification', [
            'id_utilisateur' => $demande->id_emprunteur,
            'type' => 'reservation_acceptee',
        ]);
    }

    public function test_le_proprietaire_refuse_une_demande(): void
    {
        $demande = $this->demande(2, 4);

        $this->actingAs($this->proprietaire)
            ->postJson("/api/v1/reservations/{$demande->id_reservation}/refuser")
            ->assertOk()
            ->assertJsonPath('data.statut', 'refusee');

        $this->assertDatabaseHas('notification', [
            'id_utilisateur' => $demande->id_emprunteur,
            'type' => 'reservation_refusee',
        ]);
    }

    public function test_un_autre_utilisateur_ne_peut_pas_repondre(): void
    {
        $demande = $this->demande(2, 4);

        $this->accepter($demande, Utilisateur::factory()->verifie()->create())->assertForbidden();
        $this->assertSame(StatutReservation::EnAttente, $demande->refresh()->statut);
    }

    public function test_une_demande_deja_traitee_ne_peut_plus_etre_acceptee(): void
    {
        $demande = $this->demande(2, 4, StatutReservation::Refusee);

        $this->accepter($demande)->assertJsonValidationErrors('reservation');
    }

    public function test_une_demande_hors_delai_expire_au_lieu_d_etre_acceptee(): void
    {
        $demande = $this->demande(2, 4, creee: now()->subHours(25)->toDateTimeString());

        $this->accepter($demande)->assertJsonValidationErrors('reservation');

        // Le passage en expiree est bien enregistre malgre l'erreur.
        $this->assertSame(StatutReservation::Expiree, $demande->refresh()->statut);
    }

    public function test_une_demande_dont_la_date_de_debut_est_passee_ne_peut_pas_etre_acceptee(): void
    {
        $demande = $this->demande(-1, 2, creee: now()->subHours(2)->toDateTimeString());

        $this->accepter($demande)->assertJsonValidationErrors('reservation');
        $this->assertSame(StatutReservation::EnAttente, $demande->refresh()->statut);
    }

    public function test_pas_d_acceptation_si_les_dates_sont_deja_prises(): void
    {
        $this->demande(3, 5, StatutReservation::Acceptee);
        $demande = $this->demande(4, 6);

        $this->accepter($demande)->assertJsonValidationErrors('reservation');
    }

    public function test_accepter_refuse_automatiquement_les_demandes_qui_chevauchent(): void
    {
        $demande = $this->demande(5, 8);
        $chevauchante = $this->demande(7, 10);
        $independante = $this->demande(12, 14);

        $this->accepter($demande)->assertOk();

        $this->assertSame(StatutReservation::Refusee, $chevauchante->refresh()->statut);
        $this->assertSame(StatutReservation::EnAttente, $independante->refresh()->statut);
        $this->assertDatabaseHas('notification', [
            'id_utilisateur' => $chevauchante->id_emprunteur,
            'type' => 'reservation_refusee',
        ]);
    }

    public function test_demandes_recues_du_proprietaire(): void
    {
        $this->demande(2, 4);
        $this->demande(6, 7, StatutReservation::Acceptee);

        $this->actingAs($this->proprietaire)->getJson('/api/v1/demandes-recues')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonStructure(['data' => [['id', 'statut', 'emprunteur' => ['prenom', 'nom'], 'annonce' => ['titre']]]]);
    }
}
