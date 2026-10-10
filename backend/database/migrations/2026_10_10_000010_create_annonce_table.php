<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('annonce', function (Blueprint $table) {
            $table->id('id_annonce');
            $table->string('titre');
            $table->text('description');
            $table->string('type_offre', 20);
            $table->decimal('prix_par_jour', 10, 2)->default(0);
            $table->string('ville')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('statut', 20)->default('brouillon');
            $table->string('motif_refus')->nullable();
            $table->timestamp('date_creation')->useCurrent();
            $table->timestamp('date_modification')->nullable();
            $table->foreignId('id_proprietaire')->constrained('utilisateur', 'id_utilisateur');
            $table->foreignId('id_categorie')->constrained('categorie', 'id_categorie');

            $table->index(['statut', 'id_categorie']);
            $table->index(['latitude', 'longitude']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('annonce');
    }
};
