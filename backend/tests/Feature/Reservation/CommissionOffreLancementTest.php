<?php

namespace Tests\Feature\Reservation;

use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Parametre;
use App\Models\Reservation;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Offre de lancement : les N premieres reservations d'un proprietaire sont
 * sans commission (N = parametre reservations_sans_commission, 10 par
 * defaut). La commission est calculee et figee a l'acceptation.
 */
class CommissionOffreLancementTest extends TestCase
{
    use RefreshDatabase;

    private Utilisateur $proprietaire;

    private Annonce $annonce;

    private int $jour = 1;

    protected function setUp(): void
    {
        parent::setUp();

        $this->proprietaire = Utilisateur::factory()->verifie()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $this->annonce = $this->nouvelleAnnonce($categorie);
    }

    private function nouvelleAnnonce(?Categorie $categorie = null): Annonce
    {
        return Annonce::create([
            'titre' => 'Perceuse',
            'description' => 'Description',
            'prix_par_jour' => 20,
            'statut' => StatutAnnonce::Publiee,
            'id_proprietaire' => $this->proprietaire->id_utilisateur,
            'id_categorie' => ($categorie ?? Categorie::firstOrFail())->id_categorie,
        ]);
    }

    /** Reservation d'un jour, sur un jour libre, dans le statut voulu. */
    private function reservation(StatutReservation $statut, ?Annonce $annonce = null): Reservation
    {
        $date = today()->addDays($this->jour++)->toDateString();

        return Reservation::create([
            'date_debut' => $date,
            'date_fin' => $date,
            'nombre_jours' => 1,
            'prix_total' => 100,
            'taux_commission' => 0,
            'montant_commission' => 0,
            'statut' => $statut,
            'date_limite_reponse' => now()->addDay(),
            'delai_annulation_heures' => 24,
            'id_emprunteur' => Utilisateur::factory()->create()->id_utilisateur,
            'id_annonce' => ($annonce ?? $this->annonce)->id_annonce,
        ]);
    }

    private function accepter(Reservation $reservation)
    {
        return $this->actingAs($this->proprietaire)
            ->postJson("/api/v1/reservations/{$reservation->id_reservation}/accepter");
    }

    public function test_la_10e_reservation_est_sans_commission_la_11e_avec(): void
    {
        foreach (range(1, 9) as $_) {
            $this->reservation(StatutReservation::Acceptee);
        }

        $dixieme = $this->reservation(StatutReservation::EnAttente);
        $this->accepter($dixieme)
            ->assertOk()
            ->assertJsonPath('data.taux_commission', '0.00')
            ->assertJsonPath('data.montant_commission', '0.00')
            ->assertJsonPath('data.commission_offerte', true)
            ->assertJsonPath('data.commission_estimee', false);

        $onzieme = $this->reservation(StatutReservation::EnAttente);
        $this->accepter($onzieme)
            ->assertOk()
            ->assertJsonPath('data.taux_commission', '15.00')
            ->assertJsonPath('data.montant_commission', '15.00')
            ->assertJsonPath('data.commission_offerte', false);
    }

    public function test_en_cours_et_terminees_comptent_dans_le_quota(): void
    {
        foreach (range(1, 5) as $_) {
            $this->reservation(StatutReservation::EnCours);
            $this->reservation(StatutReservation::Terminee);
        }

        $this->accepter($this->reservation(StatutReservation::EnAttente))
            ->assertJsonPath('data.taux_commission', '15.00');
    }

    public function test_refusees_expirees_et_annulees_ne_consomment_pas_le_quota(): void
    {
        foreach (range(1, 9) as $_) {
            $this->reservation(StatutReservation::Acceptee);
        }
        $this->reservation(StatutReservation::Refusee);
        $this->reservation(StatutReservation::Expiree);
        $this->reservation(StatutReservation::Annulee);

        // Seules 9 reservations comptent : la suivante est encore offerte.
        $this->accepter($this->reservation(StatutReservation::EnAttente))
            ->assertJsonPath('data.commission_offerte', true);
    }

    public function test_demandes_simultanees_sur_le_dernier_creneau_du_quota(): void
    {
        foreach (range(1, 9) as $_) {
            $this->reservation(StatutReservation::Acceptee);
        }
        // Deux demandes en attente, sur deux annonces du meme proprietaire :
        // avant l'acceptation, les deux sont estimees "offertes".
        $premiere = $this->reservation(StatutReservation::EnAttente);
        $seconde = $this->reservation(StatutReservation::EnAttente, $this->nouvelleAnnonce());

        $this->actingAs($this->proprietaire)->getJson('/api/v1/demandes-recues')
            ->assertOk()
            ->assertJsonPath('offre_lancement.restantes', 1);

        // L'acceptation est serialisee (verrou du proprietaire) : seule la
        // premiere acceptee prend le dernier creneau gratuit.
        $this->accepter($premiere)->assertJsonPath('data.commission_offerte', true);
        $this->accepter($seconde)->assertJsonPath('data.commission_offerte', false);

        $this->assertEquals(0, $premiere->refresh()->montant_commission);
        $this->assertEquals(15, $seconde->refresh()->montant_commission);
    }

    public function test_le_quota_est_configurable(): void
    {
        Parametre::where('cle', 'reservations_sans_commission')->update(['valeur' => '2']);
        $this->reservation(StatutReservation::Acceptee);
        $this->reservation(StatutReservation::Acceptee);

        $this->accepter($this->reservation(StatutReservation::EnAttente))
            ->assertJsonPath('data.commission_offerte', false);
    }

    public function test_le_taux_est_fige_a_l_acceptation(): void
    {
        Parametre::where('cle', 'reservations_sans_commission')->update(['valeur' => '0']);
        Parametre::where('cle', 'taux_commission')->update(['valeur' => '10']);
        $reservation = $this->reservation(StatutReservation::EnAttente);

        $this->accepter($reservation)->assertJsonPath('data.montant_commission', '10.00');

        // Changer le taux ensuite ne modifie pas la reservation acceptee.
        Parametre::where('cle', 'taux_commission')->update(['valeur' => '25']);
        $this->assertEquals(10, $reservation->refresh()->taux_commission);
    }

    public function test_demandes_recues_estimation_a_jour(): void
    {
        foreach (range(1, 10) as $_) {
            $this->reservation(StatutReservation::Acceptee);
        }
        // Demande creee quand l'offre etait encore active (estimation 0 enregistree).
        $this->reservation(StatutReservation::EnAttente);

        $this->actingAs($this->proprietaire)->getJson('/api/v1/demandes-recues')
            ->assertOk()
            ->assertJsonPath('offre_lancement.restantes', 0)
            ->assertJsonFragment(['statut' => 'en_attente', 'montant_commission' => '15.00', 'commission_estimee' => true]);
    }
}
