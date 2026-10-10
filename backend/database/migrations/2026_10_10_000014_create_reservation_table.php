<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservation', function (Blueprint $table) {
            $table->id('id_reservation');
            $table->date('date_debut');
            $table->date('date_fin');
            $table->unsignedInteger('nombre_jours');
            $table->decimal('prix_total', 10, 2);
            $table->decimal('taux_commission', 5, 2);
            $table->decimal('montant_commission', 10, 2);
            $table->string('statut', 20)->default('en_attente');
            $table->timestamp('date_creation')->useCurrent();
            $table->foreignId('id_emprunteur')->constrained('utilisateur', 'id_utilisateur');
            $table->foreignId('id_annonce')->constrained('annonce', 'id_annonce');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservation');
    }
};
