<?php

namespace Tests\Feature\Admin;

use App\Enums\ActionJournal;
use App\Enums\RoleAdmin;
use App\Filament\Resources\Administrateurs\Pages\CreateAdministrateur;
use App\Filament\Resources\Administrateurs\Pages\EditAdministrateur;
use App\Filament\Resources\Administrateurs\Pages\ListAdministrateurs;
use App\Models\Administrateur;
use App\Models\JournalAdmin;
use App\Models\Role;
use App\Services\JournalAdminService;
use Livewire\Livewire;

class AdministrateursEtJournalTest extends AdminTestCase
{
    public function test_un_moderateur_ne_gere_pas_les_administrateurs(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur))->get('/admin/administrateurs')->assertForbidden();
    }

    public function test_le_support_ne_voit_pas_le_journal(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support))->get('/admin/journal')->assertForbidden();
    }

    public function test_le_super_administrateur_voit_les_administrateurs_et_le_journal(): void
    {
        $this->connecter($this->administrateur());

        $this->get('/admin/administrateurs')->assertOk();
        $this->get('/admin/journal')->assertOk();
    }

    public function test_creer_un_administrateur_est_journalise(): void
    {
        $this->connecter($this->administrateur());

        Livewire::test(CreateAdministrateur::class)
            ->fillForm([
                'nom' => 'Nadia',
                'email' => 'nadia@lendly.test',
                'id_role' => Role::where('nom', 'moderateur')->value('id_role'),
                'actif' => true,
                'mot_de_passe' => 'UnMotDePasseLong1',
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $nadia = Administrateur::where('email', 'nadia@lendly.test')->firstOrFail();
        $this->assertSame(RoleAdmin::Moderateur, $nadia->roleAdmin());
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::AdministrateurCree->value, 'cible_id' => $nadia->id_admin]);
    }

    public function test_un_administrateur_ne_change_pas_son_propre_role(): void
    {
        $moi = $this->administrateur();
        $this->connecter($moi);

        Livewire::test(EditAdministrateur::class, ['record' => $moi->id_admin])
            ->fillForm(['id_role' => Role::where('nom', 'support')->value('id_role'), 'actif' => false])
            ->call('save');

        $moi->refresh();
        $this->assertSame(RoleAdmin::SuperAdmin, $moi->roleAdmin());
        $this->assertTrue($moi->actif);
    }

    public function test_reinitialiser_la_double_authentification(): void
    {
        $this->connecter($this->administrateur());
        $autre = $this->administrateur(RoleAdmin::Support);

        Livewire::test(ListAdministrateurs::class)
            ->callTableAction('reinitialiserDoubleAuthentification', $autre);

        $this->assertNull($autre->refresh()->getAppAuthenticationSecret());
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::AdministrateurModifie->value, 'cible_id' => $autre->id_admin]);
    }

    public function test_le_journal_enregistre_l_administrateur_et_l_ip(): void
    {
        $admin = $this->administrateur();
        $this->connecter($admin);

        $entree = app(JournalAdminService::class)->enregistrer(ActionJournal::UtilisateurBloque, $admin, ['motif' => 'Test']);

        $this->assertSame($admin->id_admin, $entree->id_admin);
        $this->assertSame('127.0.0.1', $entree->adresse_ip);
        $this->assertSame(['motif' => 'Test'], json_decode($entree->details, true));
        $this->assertSame(1, JournalAdmin::count());
    }
}
