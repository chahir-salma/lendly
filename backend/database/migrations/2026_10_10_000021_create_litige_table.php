<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('litige', function (Blueprint $table) {
            $table->id('id_litige');
            $table->string('motif');
            $table->text('description');
            $table->string('statut', 20)->default('ouvert');
            $table->text('resolution')->nullable();
            $table->timestamp('date_ouverture')->useCurrent();
            $table->timestamp('date_cloture')->nullable();
            $table->foreignId('id_reservation')->constrained('reservation', 'id_reservation');
            $table->foreignId('id_demandeur')->constrained('utilisateur', 'id_utilisateur');
            $table->foreignId('id_admin')->nullable()->constrained('administrateur', 'id_admin');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('litige');
    }
};
