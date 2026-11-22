<?php

namespace Tests\Feature\Admin;

use App\Enums\ActionJournal;
use App\Enums\RoleAdmin;
use App\Enums\StatutAnnonce;
use App\Enums\TypeCompte;
use App\Filament\Resources\Categories\Pages\CreateCategorie;
use App\Filament\Resources\Categories\Pages\EditCategorie;
use App\Filament\Resources\Categories\Pages\ListCategories;
use App\Filament\Resources\Secteurs\Pages\ListSecteurs;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\SecteurActivite;
use App\Models\Utilisateur;
use Livewire\Livewire;

class CataloguesTest extends AdminTestCase
{
    public function test_le_support_ne_gere_pas_les_catalogues(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Support))->get('/admin/categories')->assertForbidden();
    }

    public function test_un_moderateur_gere_les_catalogues(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        $this->get('/admin/categories')->assertOk();
        $this->get('/admin/secteurs')->assertOk();
    }

    public function test_creer_une_categorie_genere_le_slug_et_journalise(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        Livewire::test(CreateCategorie::class)
            ->fillForm(['nom' => 'Électroménager', 'icone' => 'box', 'description' => 'Appareils'])
            ->assertSchemaStateSet(['slug' => 'electromenager'])
            ->call('create')
            ->assertHasNoFormErrors();

        $categorie = Categorie::where('slug', 'electromenager')->firstOrFail();
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::CategorieCreee->value, 'cible_id' => $categorie->id_categorie]);
    }

    public function test_une_categorie_sans_icone_est_acceptee(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        Livewire::test(CreateCategorie::class)
            ->fillForm(['nom' => 'Voyage', 'slug' => 'voyage', 'icone' => null])
            ->call('create')
            ->assertHasNoFormErrors();

        $this->assertDatabaseHas('categorie', ['slug' => 'voyage', 'icone' => null]);
    }

    public function test_l_icone_doit_etre_connue_du_site(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));

        Livewire::test(CreateCategorie::class)
            ->fillForm(['nom' => 'Test', 'slug' => 'test', 'icone' => 'inconnue'])
            ->call('create')
            ->assertHasFormErrors(['icone']);
    }

    public function test_modifier_une_categorie_est_journalise(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => 'wrench']);

        Livewire::test(EditCategorie::class, ['record' => $categorie->id_categorie])
            ->fillForm(['nom' => 'Outils'])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->assertSame('Outils', $categorie->refresh()->nom);
        $this->assertSame('outillage', $categorie->slug);
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::CategorieModifiee->value]);
    }

    public function test_une_categorie_utilisee_ne_se_supprime_pas(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => 'wrench']);
        Annonce::create([
            'titre' => 'Perceuse', 'description' => 'D', 'prix_par_jour' => 20, 'statut' => StatutAnnonce::Publiee,
            'id_proprietaire' => Utilisateur::factory()->create()->id_utilisateur, 'id_categorie' => $categorie->id_categorie,
        ]);

        Livewire::test(ListCategories::class)->callTableAction('delete', $categorie)->assertNotified('Suppression impossible');

        $this->assertDatabaseHas('categorie', ['id_categorie' => $categorie->id_categorie]);
    }

    public function test_une_categorie_vide_se_supprime_et_c_est_journalise(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));
        $categorie = Categorie::create(['nom' => 'Vide', 'slug' => 'vide', 'icone' => 'box']);

        Livewire::test(ListCategories::class)->callTableAction('delete', $categorie);

        $this->assertDatabaseMissing('categorie', ['id_categorie' => $categorie->id_categorie]);
        $this->assertDatabaseHas('journal_admin', ['action' => ActionJournal::CategorieSupprimee->value]);
    }

    public function test_un_secteur_utilise_ne_se_supprime_pas(): void
    {
        $this->connecter($this->administrateur(RoleAdmin::Moderateur));
        $secteur = SecteurActivite::create(['nom' => 'BTP test', 'slug' => 'btp-test']);
        Utilisateur::factory()->create(['type_compte' => TypeCompte::Professionnel, 'id_secteur' => $secteur->id_secteur]);

        Livewire::test(ListSecteurs::class)->callTableAction('delete', $secteur)->assertNotified('Suppression impossible');

        $this->assertDatabaseHas('secteur_activite', ['id_secteur' => $secteur->id_secteur]);
    }
}
