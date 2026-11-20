<?php

namespace Database\Seeders;

use App\Models\SecteurActivite;
use Illuminate\Database\Seeder;

class SecteurActiviteSeeder extends Seeder
{
    /**
     * Liste provisoire (a confirmer avec le client), modifiable depuis le
     * back-office (etape 7).
     */
    public function run(): void
    {
        $secteurs = [
            ['nom' => 'BTP', 'slug' => 'btp'],
            ['nom' => 'Événementiel', 'slug' => 'evenementiel'],
            ['nom' => 'Beauté & bien-être', 'slug' => 'beaute-bien-etre'],
            ['nom' => 'Jardinage & extérieur', 'slug' => 'jardinage-exterieur'],
            ['nom' => 'Restauration', 'slug' => 'restauration'],
            ['nom' => 'Autre', 'slug' => 'autre'],
        ];

        foreach ($secteurs as $secteur) {
            SecteurActivite::query()->firstOrCreate(['slug' => $secteur['slug']], $secteur);
        }
    }
}
