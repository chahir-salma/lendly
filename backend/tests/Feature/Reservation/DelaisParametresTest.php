<?php

namespace Tests\Feature\Reservation;

use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Disponibilite;
use App\Models\Notification;
use App\Models\Parametre;
use App\Models\Reservation;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Les delais de reponse (regle 9) et d'annulation (regle 10) viennent de la
 * table parametre et sont figes dans chaque reservation a sa creation : une
 * modification ne s'applique qu'aux reservations futures.
 */
class DelaisParametresTest extends TestCase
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
        Disponibilite::create([
            'date_debut' => today()->addDay()->toDateString(),
            'date_fin' => today()->addDays(30)->toDateString(),
            'id_annonce' => $this->annonce->id_annonce,
        ]);
    }

    private function demander(int $debut): Reservation
    {
        $id = $this->actingAs($this->emprunteur)->postJson("/api/v1/annonces/{$this->annonce->id_annonce}/reservations", [
            'date_debut' => today()->addDays($debut)->toDateString(),
            'date_fin' => today()->addDays($debut)->toDateString(),
        ])->assertCreated()->json('data.id');

        return Reservation::findOrFail($id);
    }

    private function parametre(string $cle, string $valeur): void
    {
        Parametre::where('cle', $cle)->update(['valeur' => $valeur]);
    }

    public function test_les_delais_par_defaut_sont_de_24_h(): void
    {
        $this->freezeSecond();
        $reservation = $this->demander(5);

        $this->assertTrue($reservation->date_limite_reponse->equalTo(now()->addHours(24)));
        $this->assertSame(24, $reservation->delai_annulation_heures);
    }

    public function test_le_delai_de_reponse_vient_de_parametre(): void
    {
        $this->freezeSecond();
        $this->parametre('delai_reponse_heures', '48');

        $reservation = $this->demander(5);

        $this->assertTrue($reservation->date_limite_reponse->equalTo(now()->addHours(48)));
        $this->assertDatabaseHas('notification', ['type' => 'reservation_demandee']);
        $this->assertStringContainsString('48 h', Notification::firstOrFail()->contenu);
    }

    public function test_modifier_le_delai_de_reponse_ne_touche_pas_les_demandes_existantes(): void
    {
        $reservation = $this->demander(5);
        $this->parametre('delai_reponse_heures', '1');

        // 2 h plus tard : la demande (creee avec 24 h) n'expire pas.
        $this->travel(2)->hours();
        $this->artisan('reservations:actualiser')->assertSuccessful();

        $this->assertSame(StatutReservation::EnAttente, $reservation->refresh()->statut);
    }

    public function test_le_seuil_d_annulation_vient_de_parametre_et_reste_fige(): void
    {
        // Remise dans 4 jours ; seuil a 72 h : la veille de J-2 a 00:00.
        $this->parametre('delai_annulation_heures', '72');
        $reservation = $this->demander(4);
        $this->parametre('delai_annulation_heures', '0');
        $reservation->update(['statut' => StatutReservation::Acceptee, 'date_reponse' => now()]);

        $this->assertTrue($reservation->refresh()->limiteAnnulationRemboursee()->equalTo(today()->addDays(1)));

        // A J+1 00:00, le seuil (72 h) est atteint : litige, pas de remboursement.
        $this->travelTo(today()->addDay());
        $this->actingAs($this->emprunteur)
            ->postJson("/api/v1/reservations/{$reservation->id_reservation}/annuler")
            ->assertOk()
            ->assertJsonPath('consequence', 'litige');
    }

    public function test_la_ressource_expose_la_limite_de_remboursement(): void
    {
        $this->demander(5);

        $this->actingAs($this->emprunteur)->getJson('/api/v1/mes-reservations')
            ->assertOk()
            ->assertJsonPath('data.0.delai_annulation_heures', 24);
    }

    public function test_les_reglages_publics_viennent_de_parametre(): void
    {
        $this->parametre('delai_reponse_heures', '36');

        $this->getJson('/api/v1/reglages')
            ->assertOk()
            ->assertExactJson(['data' => ['delai_reponse_heures' => 36, 'delai_annulation_heures' => 24]]);
    }
}
