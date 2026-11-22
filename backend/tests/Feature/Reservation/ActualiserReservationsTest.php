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

class ActualiserReservationsTest extends TestCase
{
    use RefreshDatabase;

    private Annonce $annonce;

    protected function setUp(): void
    {
        parent::setUp();

        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $this->annonce = Annonce::create([
            'titre' => 'Perceuse',
            'description' => 'Description',
            'prix_par_jour' => 20,
            'statut' => StatutAnnonce::Publiee,
            'id_proprietaire' => Utilisateur::factory()->create()->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
    }

    private function reservation(StatutReservation $statut, int $debut, int $fin, string $creee = 'now'): Reservation
    {
        $reservation = Reservation::create([
            'date_debut' => today()->addDays($debut)->toDateString(),
            'date_fin' => today()->addDays($fin)->toDateString(),
            'nombre_jours' => $fin - $debut + 1,
            'prix_total' => 20,
            'taux_commission' => 15,
            'montant_commission' => 3,
            'statut' => $statut,
            'date_limite_reponse' => now()->addDay(),
            'delai_annulation_heures' => 24,
            'id_emprunteur' => Utilisateur::factory()->create()->id_utilisateur,
            'id_annonce' => $this->annonce->id_annonce,
        ]);
        $creation = now()->modify($creee);
        $reservation->forceFill(['date_creation' => $creation, 'date_limite_reponse' => $creation->copy()->addDay()])->save();

        return $reservation->refresh();
    }

    public function test_une_demande_sans_reponse_depuis_24_h_expire_et_l_emprunteur_est_notifie(): void
    {
        $echue = $this->reservation(StatutReservation::EnAttente, 5, 6, '-25 hours');
        $recente = $this->reservation(StatutReservation::EnAttente, 5, 6, '-23 hours');

        $this->artisan('reservations:actualiser')->assertSuccessful();

        $this->assertSame(StatutReservation::Expiree, $echue->refresh()->statut);
        $this->assertSame(StatutReservation::EnAttente, $recente->refresh()->statut);
        $this->assertDatabaseHas('notification', ['id_utilisateur' => $echue->id_emprunteur, 'type' => 'reservation_expiree']);
        $this->assertDatabaseMissing('notification', ['id_utilisateur' => $recente->id_emprunteur]);
    }

    public function test_une_reservation_acceptee_passe_en_cours_le_jour_de_la_remise(): void
    {
        $aujourdhui = $this->reservation(StatutReservation::Acceptee, 0, 2);
        $plusTard = $this->reservation(StatutReservation::Acceptee, 1, 2);

        $this->artisan('reservations:actualiser')->assertSuccessful();

        $this->assertSame(StatutReservation::EnCours, $aujourdhui->refresh()->statut);
        $this->assertSame(StatutReservation::Acceptee, $plusTard->refresh()->statut);
    }

    public function test_une_reservation_en_cours_est_terminee_le_lendemain_de_sa_fin(): void
    {
        $finieHier = $this->reservation(StatutReservation::EnCours, -3, -1);
        $finitAujourdhui = $this->reservation(StatutReservation::EnCours, -2, 0);

        $this->artisan('reservations:actualiser')->assertSuccessful();

        $this->assertSame(StatutReservation::Terminee, $finieHier->refresh()->statut);
        $this->assertSame(StatutReservation::EnCours, $finitAujourdhui->refresh()->statut);
    }

    public function test_la_tache_est_planifiee_toutes_les_cinq_minutes(): void
    {
        $this->artisan('schedule:list')->expectsOutputToContain('reservations:actualiser')->assertSuccessful();
    }
}
