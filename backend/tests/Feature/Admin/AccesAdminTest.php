<?php

namespace Tests\Feature\Admin;

use App\Enums\PermissionAdmin;
use App\Enums\RoleAdmin;
use App\Models\Administrateur;
use App\Models\Utilisateur;

class AccesAdminTest extends AdminTestCase
{
    public function test_la_page_de_connexion_s_affiche(): void
    {
        $this->get('/admin/login')->assertOk();
    }

    public function test_un_visiteur_est_renvoye_vers_la_connexion(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
    }

    public function test_un_utilisateur_du_site_n_a_pas_acces(): void
    {
        $this->actingAs(Utilisateur::factory()->create())->get('/admin')->assertRedirect('/admin/login');
    }

    public function test_un_administrateur_actif_accede_au_tableau_de_bord(): void
    {
        $this->connecter($this->administrateur())->get('/admin')->assertOk();
    }

    public function test_un_administrateur_desactive_est_refuse(): void
    {
        $this->connecter($this->administrateur(actif: false))->get('/admin')->assertForbidden();
    }

    public function test_la_double_authentification_est_obligatoire(): void
    {
        $this->connecter($this->administrateur(doubleAuthentification: false))
            ->get('/admin')
            ->assertRedirect('/admin/multi-factor-authentication/set-up');
    }

    public function test_permissions_par_role(): void
    {
        $moderateur = $this->administrateur(RoleAdmin::Moderateur);
        $support = $this->administrateur(RoleAdmin::Support);

        $this->assertTrue($moderateur->aLaPermission(PermissionAdmin::AnnoncesModerer));
        $this->assertTrue($moderateur->aLaPermission(PermissionAdmin::KycDecider));
        $this->assertFalse($moderateur->aLaPermission(PermissionAdmin::UtilisateursBloquer));
        $this->assertTrue($support->aLaPermission(PermissionAdmin::UtilisateursBloquer));
        $this->assertFalse($support->aLaPermission(PermissionAdmin::KycConsulter));
        $this->assertTrue($this->administrateur()->aLaPermission(PermissionAdmin::AdministrateursGerer));
    }

    public function test_la_commande_cree_un_administrateur(): void
    {
        $this->artisan('admin:creer', ['email' => 'chef@lendly.test', '--nom' => 'Chef'])
            ->expectsQuestion('Mot de passe (12 caractères minimum)', 'UnMotDePasseLong1')
            ->expectsQuestion('Confirmez le mot de passe', 'UnMotDePasseLong1')
            ->assertSuccessful();

        $administrateur = Administrateur::where('email', 'chef@lendly.test')->firstOrFail();
        $this->assertSame(RoleAdmin::SuperAdmin, $administrateur->roleAdmin());
        $this->assertNotSame('UnMotDePasseLong1', $administrateur->mot_de_passe);
    }

    public function test_la_commande_refuse_un_mot_de_passe_trop_court(): void
    {
        $this->artisan('admin:creer', ['email' => 'chef@lendly.test', '--nom' => 'Chef'])
            ->expectsQuestion('Mot de passe (12 caractères minimum)', 'court')
            ->expectsQuestion('Confirmez le mot de passe', 'court')
            ->assertFailed();

        $this->assertDatabaseMissing('administrateur', ['email' => 'chef@lendly.test']);
    }
}
