<?php

namespace Tests\Feature\Admin;

use App\Enums\ActionJournal;
use App\Enums\RoleAdmin;
use App\Enums\StatutAnnonce;
use App\Enums\StatutCompte;
use App\Enums\StatutReservation;
use App\Filament\Resources\Utilisateurs\Pages\ListUtilisateurs;
use App\Mail\MessageCompteMail;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Reservation;
use App\Models\Utilisateur;
use App\Services\Admin\GestionUtilisateurService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Livewire\Livewire;

class UtilisateursTest extends AdminTestCase
{
    private Utilisateur $proprietaire;

    private Annonce $annonce;

    protected function setUp(): void
    {
        parent::setUp();

        Mail::fake();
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

    private function reservation(StatutReservation $statut): Reservation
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
            'id_emprunteur' => Utilisateur::factory()->verifie()->create()->id_utilisateur,
            'id_annonce' => $this->annonce->id_annonce,
        ]);
    }

    public function test_le_support_voit_la_liste_des_utilisateurs(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support))->get('/admin/utilisateurs')->assertOk();
    }

    public function test_un_moderateur_ne_voit_pas_les_utilisateurs(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur))->get('/admin/utilisateurs')->assertForbidden();
    }

    public function test_bloquer_un_utilisateur(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support));
        $enAttente = $this->reservation(StatutReservation::EnAttente);
        $acceptee = $this->reservation(StatutReservation::Acceptee);

        Livewire::test(ListUtilisateurs::class)
            ->callTableAction('bloquer', $this->proprietaire, data: ['motif' => 'Annonces frauduleuses.'])
            ->assertHasNoTableActionErrors();

        $this->assertSame(StatutCompte::Bloque, $this->proprietaire->refresh()->statut_compte);
        // Demande en attente refusee et emprunteur prevenu ; reservation acceptee intacte.
        $this->assertSame(StatutReservation::Refusee, $enAttente->refresh()->statut);
        $this->assertDatabaseHas('notification', ['id_utilisateur' => $enAttente->id_emprunteur, 'type' => 'reservation_refusee']);
        $this->assertSame(StatutReservation::Acceptee, $acceptee->refresh()->statut);
        // Journal et e-mail avec le motif.
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::UtilisateurBloque->value, 'cible_id' => $this->proprietaire->id_utilisateur]);
        Mail::assertQueued(MessageCompteMail::class, fn (MessageCompteMail $mail) => $mail->hasTo($this->proprietaire->email)
            && str_contains($mail->contenu, 'Annonces frauduleuses.'));
    }

    public function test_le_blocage_annule_les_demandes_envoyees_par_l_utilisateur(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support));
        $emprunteur = Utilisateur::factory()->verifie()->create();
        $creer = fn (StatutReservation $statut) => Reservation::create([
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
        $enAttente = $creer(StatutReservation::EnAttente);
        $acceptee = $creer(StatutReservation::Acceptee);

        app(GestionUtilisateurService::class)->bloquer($emprunteur, 'Fraude.');

        $enAttente->refresh();
        $this->assertSame(StatutReservation::Annulee, $enAttente->statut);
        $this->assertNull($enAttente->annulee_par);
        $this->assertSame(StatutReservation::Acceptee, $acceptee->refresh()->statut);
        $this->assertDatabaseHas('notification', ['id_utilisateur' => $this->proprietaire->id_utilisateur, 'type' => 'reservation_annulee']);
    }

    public function test_le_motif_est_obligatoire(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support));

        Livewire::test(ListUtilisateurs::class)
            ->callTableAction('bloquer', $this->proprietaire, data: ['motif' => ''])
            ->assertHasTableActionErrors(['motif' => 'required']);

        $this->assertSame(StatutCompte::Actif, $this->proprietaire->refresh()->statut_compte);
    }

    public function test_les_annonces_d_un_compte_bloque_sont_masquees_puis_reapparaissent(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support));
        $service = app(GestionUtilisateurService::class);

        $service->bloquer($this->proprietaire, 'Test');
        $this->getJson('/api/v1/annonces')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/v1/annonces/{$this->annonce->id_annonce}")->assertNotFound();
        $this->assertSame(StatutAnnonce::Publiee, $this->annonce->refresh()->statut);

        $service->debloquer($this->proprietaire->refresh());
        $this->getJson('/api/v1/annonces')->assertOk()->assertJsonCount(1, 'data');
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::UtilisateurDebloque->value]);
    }

    public function test_le_blocage_ferme_les_sessions(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support));
        DB::table('sessions')->insert(['id' => 'session-test', 'user_id' => $this->proprietaire->id_utilisateur, 'payload' => '', 'last_activity' => time()]);

        app(GestionUtilisateurService::class)->bloquer($this->proprietaire, 'Test');

        $this->assertDatabaseMissing('sessions', ['id' => 'session-test']);
    }

    public function test_un_compte_bloque_est_refuse_par_l_api(): void
    {
        $bloque = Utilisateur::factory()->bloque()->create();

        $this->actingAs($bloque)->getJson('/api/v1/profil')->assertForbidden();
    }
}
