<?php

namespace Tests\Feature\Annonce;

use App\Enums\StatutAnnonce;
use App\Models\Annonce;
use App\Models\Categorie;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SuggestionsEtTriTest extends TestCase
{
    use RefreshDatabase;

    private function annonce(Utilisateur $proprietaire, Categorie $categorie, float $prix, string $titre = 'Objet'): Annonce
    {
        return Annonce::create([
            'titre' => $titre,
            'description' => 'Description',
            'prix_par_jour' => $prix,
            'statut' => StatutAnnonce::Publiee,
            'id_proprietaire' => $proprietaire->id_utilisateur,
            'id_categorie' => $categorie->id_categorie,
        ]);
    }

    public function test_tri_par_prix_croissant_et_decroissant(): void
    {
        $proprietaire = Utilisateur::factory()->create();
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $this->annonce($proprietaire, $categorie, 30, 'Moyen');
        $this->annonce($proprietaire, $categorie, 10, 'Bas');
        $this->annonce($proprietaire, $categorie, 50, 'Haut');

        $this->getJson('/api/v1/annonces?tri=prix_croissant')
            ->assertOk()
            ->assertJsonPath('data.0.titre', 'Bas')
            ->assertJsonPath('data.2.titre', 'Haut');

        $this->getJson('/api/v1/annonces?tri=prix_decroissant')
            ->assertOk()
            ->assertJsonPath('data.0.titre', 'Haut');

        $this->getJson('/api/v1/annonces?tri=nimporte')->assertJsonValidationErrors('tri');
    }

    public function test_la_recherche_indique_si_le_proprietaire_est_verifie(): void
    {
        $categorie = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $this->annonce(Utilisateur::factory()->verifie()->create(['nom' => 'Benali']), $categorie, 20);

        $this->getJson('/api/v1/annonces')
            ->assertOk()
            ->assertJsonPath('data.0.proprietaire.verifie', true)
            ->assertJsonPath('data.0.proprietaire.nom', 'B.');
    }

    public function test_suggestions_du_proprietaire_et_similaires(): void
    {
        $outillage = Categorie::create(['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => null]);
        $camping = Categorie::create(['nom' => 'Camping', 'slug' => 'camping', 'icone' => null]);
        $karim = Utilisateur::factory()->create();
        $sara = Utilisateur::factory()->create();

        $courante = $this->annonce($karim, $outillage, 20, 'Perceuse');
        $this->annonce($karim, $camping, 30, 'Tente de Karim');
        $this->annonce($sara, $outillage, 15, 'Echelle de Sara');
        $this->annonce($sara, $camping, 15, 'Rechaud de Sara');

        $this->getJson("/api/v1/annonces/{$courante->id_annonce}/suggestions")
            ->assertOk()
            ->assertJsonCount(1, 'proprietaire')
            ->assertJsonPath('proprietaire.0.titre', 'Tente de Karim')
            ->assertJsonCount(1, 'similaires')
            ->assertJsonPath('similaires.0.titre', 'Echelle de Sara');
    }
}
