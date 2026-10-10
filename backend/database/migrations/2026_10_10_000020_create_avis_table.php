<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('avis', function (Blueprint $table) {
            $table->id('id_avis');
            $table->unsignedTinyInteger('note');
            $table->text('commentaire')->nullable();
            $table->timestamp('date_creation')->useCurrent();
            $table->foreignId('id_auteur')->constrained('utilisateur', 'id_utilisateur');
            $table->foreignId('id_destinataire')->constrained('utilisateur', 'id_utilisateur');
            $table->foreignId('id_reservation')->constrained('reservation', 'id_reservation');

            $table->unique(['id_reservation', 'id_auteur']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('avis');
    }
};
