<?php

namespace Tests\Feature\Admin;

use App\Enums\ActionJournal;
use App\Enums\RoleAdmin;
use App\Enums\StatutAnnonce;
use App\Enums\StatutReservation;
use App\Filament\Resources\Annonces\Pages\ViewAnnonce;
use App\Mail\NotificationMail;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Reservation;
use App\Models\Utilisateur;
use Illuminate\Support\Facades\Mail;
use Livewire\Livewire;

class ModerationAnnonceTest extends AdminTestCase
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
            'statut' => StatutAnnonce::EnModeration,
            'id_proprietaire' => $this->proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
    }

    private function page()
    {
        return Livewire::test(ViewAnnonce::class, ['record' => $this->annonce->id_annonce]);
    }

    public function test_le_support_ne_modere_pas(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support))->get('/admin/annonces')->assertForbidden();
    }

    public function test_un_moderateur_voit_les_annonces(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        $this->get('/admin/annonces')->assertOk();
        $this->get("/admin/annonces/{$this->annonce->id_annonce}")->assertOk();
    }

    public function test_publier(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        $this->page()->callAction('publier')->assertHasNoActionErrors();

        $this->assertSame(StatutAnnonce::Publiee, $this->annonce->refresh()->statut);
        $this->assertDatabaseHas('notification', ['id_utilisateur' => $this->proprietaire->id_utilisateur, 'type' => 'annonce_publiee']);
        Mail::assertQueued(NotificationMail::class, fn (NotificationMail $mail) => $mail->hasTo($this->proprietaire->email));
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::AnnoncePubliee->value, 'cible_id' => $this->annonce->id_annonce]);
    }

    public function test_refuser_avec_motif(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        $this->page()->callAction('refuser', data: ['motif' => 'Photos floues.'])->assertHasNoActionErrors();

        $this->annonce->refresh();
        $this->assertSame(StatutAnnonce::Refusee, $this->annonce->statut);
        $this->assertSame('Photos floues.', $this->annonce->motif_refus);
        Mail::assertQueued(NotificationMail::class, fn (NotificationMail $mail) => str_contains($mail->notification->contenu, 'Photos floues.'));
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::AnnonceRefusee->value]);
    }

    public function test_le_motif_de_refus_est_obligatoire(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        $this->page()->callAction('refuser', data: ['motif' => ''])->assertHasActionErrors(['motif' => 'required']);

        $this->assertSame(StatutAnnonce::EnModeration, $this->annonce->refresh()->statut);
    }

    public function test_retirer_une_annonce_publiee(): void
    {
        $this->annonce->update(['statut' => StatutAnnonce::Publiee]);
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
            'id_emprunteur' => Utilisateur::factory()->verifie()->create()->id_utilisateur,
            'id_annonce' => $this->annonce->id_annonce,
        ]);
        $enAttente = $creer(StatutReservation::EnAttente);
        $acceptee = $creer(StatutReservation::Acceptee);
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        $this->page()->callAction('retirer', data: ['motif' => 'Objet interdit.'])->assertHasNoActionErrors();

        $this->annonce->refresh();
        $this->assertSame(StatutAnnonce::Refusee, $this->annonce->statut);
        $this->assertSame('Objet interdit.', $this->annonce->motif_refus);
        $this->assertSame(StatutReservation::Refusee, $enAttente->refresh()->statut);
        $this->assertSame(StatutReservation::Acceptee, $acceptee->refresh()->statut);
        $this->assertDatabaseHas('notification', ['id_utilisateur' => $this->proprietaire->id_utilisateur, 'type' => 'annonce_retiree']);
        $this->assertDatabaseHas('notification', ['id_utilisateur' => $enAttente->id_emprunteur, 'type' => 'reservation_refusee']);
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::AnnonceRetiree->value]);
    }

    public function test_on_ne_publie_pas_une_annonce_deja_publiee(): void
    {
        $this->annonce->update(['statut' => StatutAnnonce::Publiee]);
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        $this->page()->assertActionHidden('publier')->assertActionHidden('refuser')->assertActionVisible('retirer');
    }
}
