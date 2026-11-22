<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Messagerie (etape 5) :
 * - est_systeme : message automatique de la plateforme (ex. adresse de
 *   remise envoyee a l'acceptation), envoye au nom du proprietaire ;
 * - index pour la liste des conversations et le comptage des non lus ;
 * - parametre delai_email_message_minutes : un seul e-mail groupe si des
 *   messages restent non lus apres ce delai.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('message', function (Blueprint $table) {
            $table->boolean('est_systeme')->default(false)->after('lu_le');
            $table->index(['id_conversation', 'id_message']);
            $table->index(['id_conversation', 'lu_le']);
        });

        DB::table('parametre')->insertOrIgnore([
            'cle' => 'delai_email_message_minutes',
            'valeur' => '10',
            'description' => 'Messagerie : un e-mail groupe est envoye si des messages restent non lus apres ce delai, en minutes.',
        ]);
    }

    public function down(): void
    {
        Schema::table('message', function (Blueprint $table) {
            $table->dropIndex(['id_conversation', 'id_message']);
            $table->dropIndex(['id_conversation', 'lu_le']);
            $table->dropColumn('est_systeme');
        });

        DB::table('parametre')->where('cle', 'delai_email_message_minutes')->delete();
    }
};
