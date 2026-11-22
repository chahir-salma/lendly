<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parametre', function (Blueprint $table) {
            $table->id('id_parametre');
            $table->string('cle', 100)->unique();
            $table->string('valeur');
            $table->string('description')->nullable();
        });

        // Valeur de depart indispensable au calcul des reservations :
        // inseree par la migration pour exister dans tous les environnements.
        DB::table('parametre')->insert([
            'cle' => 'taux_commission',
            'valeur' => '15',
            'description' => 'Commission de la plateforme en %, prelevee sur le proprietaire.',
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('parametre');
    }
};
