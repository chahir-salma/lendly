<?php

namespace Database\Seeders;

use App\Models\Categorie;
use Illuminate\Database\Seeder;

class CategorieSeeder extends Seeder
{
    /**
     * Les 6 categories de depart, gerables ensuite depuis le back-office
     * (etape 7) : rien n'est code en dur ailleurs, le front les lit via l'API.
     */
    public function run(): void
    {
        $categories = [
            ['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => 'wrench'],
            ['nom' => 'Beauté', 'slug' => 'beaute', 'icone' => 'sparkles'],
            ['nom' => 'Jardinage', 'slug' => 'jardinage', 'icone' => 'sprout'],
            ['nom' => 'Fête', 'slug' => 'fete', 'icone' => 'party-popper'],
            ['nom' => 'Camping', 'slug' => 'camping', 'icone' => 'tent'],
            ['nom' => 'Autre', 'slug' => 'autre', 'icone' => 'box'],
        ];

        foreach ($categories as $categorie) {
            Categorie::query()->firstOrCreate(['slug' => $categorie['slug']], $categorie);
        }
    }
}
