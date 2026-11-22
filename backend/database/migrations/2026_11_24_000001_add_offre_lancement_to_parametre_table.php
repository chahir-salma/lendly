<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Offre de lancement : les N premieres reservations de chaque proprietaire
 * sont sans commission. Le taux de commission reste provisoire (a confirmer
 * avec le client).
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('parametre')->insert([
            'cle' => 'reservations_sans_commission',
            'valeur' => '10',
            'description' => 'Offre de lancement : nombre de premieres reservations de chaque proprietaire sans commission.',
        ]);

        DB::table('parametre')
            ->where('cle', 'taux_commission')
            ->update(['description' => 'Commission de la plateforme en %, prelevee sur le proprietaire (valeur provisoire, a confirmer avec le client).']);
    }

    public function down(): void
    {
        DB::table('parametre')->where('cle', 'reservations_sans_commission')->delete();
    }
};
