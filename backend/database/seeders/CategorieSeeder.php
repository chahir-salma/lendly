<?php

namespace Database\Seeders;

use App\Models\Categorie;
use Illuminate\Database\Seeder;

class CategorieSeeder extends Seeder
{
    /**
     * Liste provisoire, modifiable depuis le back-office (etape 7).
     */
    public function run(): void
    {
        $categories = [
            ['nom' => 'Outillage', 'slug' => 'outillage', 'icone' => 'wrench'],
            ['nom' => 'Electromenager', 'slug' => 'electromenager', 'icone' => 'washing-machine'],
            ['nom' => 'Electronique', 'slug' => 'electronique', 'icone' => 'cpu'],
            ['nom' => 'Sport et loisirs', 'slug' => 'sport-loisirs', 'icone' => 'bicycle'],
            ['nom' => 'Mode', 'slug' => 'mode', 'icone' => 'shirt'],
            ['nom' => 'Puericulture', 'slug' => 'puericulture', 'icone' => 'baby'],
            ['nom' => 'Vehicules', 'slug' => 'vehicules', 'icone' => 'car'],
            ['nom' => 'Autre', 'slug' => 'autre', 'icone' => 'box'],
        ];

        foreach ($categories as $categorie) {
            Categorie::query()->firstOrCreate(['slug' => $categorie['slug']], $categorie);
        }
    }
}
