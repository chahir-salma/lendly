<?php

namespace Database\Seeders;

use App\Models\Categorie;
use Illuminate\Database\Seeder;

class CategorieSeeder extends Seeder
{
    /**
     * Les 6 categories de depart, gerables ensuite depuis le back-office
     * (etape 7) : rien n'est code en dur ailleurs, le front les lit via l'API.
     * updateOrCreate (seeder de developpement) : relancer le seeder remet
     * les textes de depart.
     */
    public function run(): void
    {
        $categories = [
            ['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => 'wrench', 'description' => 'Perceuses, échelles, bétonnières : le bon outil pour vos travaux, sans l’acheter.'],
            ['nom' => 'Beauté', 'slug' => 'beaute', 'icone' => 'sparkles', 'description' => 'Matériel de coiffure, d’esthétique et de soin, pour une occasion ou pour les pros.'],
            ['nom' => 'Jardinage', 'slug' => 'jardinage', 'icone' => 'sprout', 'description' => 'Tondeuses, taille-haies, brouettes : tout pour entretenir votre extérieur.'],
            ['nom' => 'Fête', 'slug' => 'fete', 'icone' => 'party-popper', 'description' => 'Sono, tables, projecteurs, tenues : réussissez vos événements à moindre coût.'],
            ['nom' => 'Camping', 'slug' => 'camping', 'icone' => 'tent', 'description' => 'Tentes, glacières, réchauds : partez à l’aventure avec l’équipement d’un voisin.'],
            ['nom' => 'Autre', 'slug' => 'autre', 'icone' => 'box', 'description' => 'Tout ce qui ne rentre dans aucune case, mais peut toujours rendre service.'],
        ];

        foreach ($categories as $categorie) {
            Categorie::query()->updateOrCreate(['slug' => $categorie['slug']], $categorie);
        }
    }
}
