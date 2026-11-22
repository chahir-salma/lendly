<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Les deux delais de reservation deviennent des parametres (table
 * "parametre"), figes dans chaque reservation a sa creation : une
 * modification ne s'applique qu'aux reservations futures.
 * - delai_reponse_heures : delai de reponse du proprietaire (regle 9)
 * - delai_annulation_heures : seuil du remboursement automatique, compte
 *   avant le jour de remise a 00:00 (regle 10)
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('parametre')->insertOrIgnore([
            [
                'cle' => 'delai_reponse_heures',
                'valeur' => '24',
                'description' => 'Delai de reponse du proprietaire a une demande, en heures (regle 9). S\'applique aux nouvelles demandes.',
            ],
            [
                'cle' => 'delai_annulation_heures',
                'valeur' => '24',
                'description' => 'Annulation par l\'emprunteur remboursee si elle intervient plus de N heures avant le jour de remise a 00:00 (regle 10). S\'applique aux nouvelles demandes.',
            ],
        ]);

        if (! Schema::hasColumn('reservation', 'date_limite_reponse')) {
            Schema::table('reservation', function (Blueprint $table) {
                $table->dateTime('date_limite_reponse')->nullable()->after('date_creation');
                $table->unsignedSmallInteger('delai_annulation_heures')->nullable()->after('date_limite_reponse');
            });
        }

        // Reservations existantes : valeurs en vigueur jusqu'ici (24 h).
        DB::table('reservation')->orderBy('id_reservation')->each(function (object $reservation) {
            DB::table('reservation')->where('id_reservation', $reservation->id_reservation)->update([
                'date_limite_reponse' => date('Y-m-d H:i:s', strtotime($reservation->date_creation.' +24 hours')),
                'delai_annulation_heures' => 24,
            ]);
        });

        Schema::table('reservation', function (Blueprint $table) {
            // DATETIME : MySQL refuse un TIMESTAMP NOT NULL sans valeur par defaut.
            $table->dateTime('date_limite_reponse')->nullable(false)->change();
            $table->unsignedSmallInteger('delai_annulation_heures')->nullable(false)->change();
            $table->index(['statut', 'date_limite_reponse']);
        });
    }

    public function down(): void
    {
        Schema::table('reservation', function (Blueprint $table) {
            $table->dropIndex(['statut', 'date_limite_reponse']);
            $table->dropColumn(['date_limite_reponse', 'delai_annulation_heures']);
        });

        DB::table('parametre')->whereIn('cle', ['delai_reponse_heures', 'delai_annulation_heures'])->delete();
    }
};
