<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('verification_kyc', function (Blueprint $table) {
            $table->id('id_kyc');
            $table->string('chemin_cin_recto');
            $table->string('chemin_cin_verso');
            $table->string('chemin_selfie');
            $table->string('statut', 20)->default('en_attente');
            $table->string('motif_refus')->nullable();
            $table->timestamp('date_soumission')->useCurrent();
            $table->timestamp('date_decision')->nullable();
            $table->foreignId('id_utilisateur')->constrained('utilisateur', 'id_utilisateur');
            $table->foreignId('id_admin')->nullable()->constrained('administrateur', 'id_admin');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('verification_kyc');
    }
};
