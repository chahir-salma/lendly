<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Page du site vers laquelle renvoie une notification (chemin relatif, ex.
 * "/demandes-recues"). Facultatif : une notification peut n'avoir aucun lien.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notification', function (Blueprint $table) {
            $table->string('lien', 255)->nullable()->after('contenu');
            $table->index(['id_utilisateur', 'lue']);
        });
    }

    public function down(): void
    {
        Schema::table('notification', function (Blueprint $table) {
            $table->dropIndex(['id_utilisateur', 'lue']);
            $table->dropColumn('lien');
        });
    }
};
