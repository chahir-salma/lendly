<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lendly est une plateforme de location payante : il n'y a pas de pret
 * gratuit, donc plus de type d'offre. Le prix par jour est toujours fixe
 * par le proprietaire.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('annonce', function (Blueprint $table) {
            $table->dropColumn('type_offre');
        });
    }

    public function down(): void
    {
        Schema::table('annonce', function (Blueprint $table) {
            $table->string('type_offre', 20)->default('location')->after('description');
        });
    }
};
