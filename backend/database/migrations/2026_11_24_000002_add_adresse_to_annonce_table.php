<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Adresse exacte de l'objet (quartier et adresse), facultative et jamais
 * publique : elle n'est communiquee qu'au proprietaire et a l'emprunteur
 * d'une reservation acceptee.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('annonce', function (Blueprint $table) {
            $table->string('quartier', 255)->nullable()->after('ville');
            $table->string('adresse', 255)->nullable()->after('quartier');
        });
    }

    public function down(): void
    {
        Schema::table('annonce', function (Blueprint $table) {
            $table->dropColumn(['quartier', 'adresse']);
        });
    }
};
