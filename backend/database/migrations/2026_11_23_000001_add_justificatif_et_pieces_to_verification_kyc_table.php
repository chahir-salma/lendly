<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('verification_kyc', function (Blueprint $table) {
            // Professionnels : justificatif d'activite (ICE ou registre de commerce).
            $table->string('chemin_justificatif_activite')->nullable()->after('chemin_selfie');
            // Dossier a completer : pieces a renvoyer (cin_recto, cin_verso, selfie, justificatif_activite).
            $table->json('pieces_a_completer')->nullable()->after('motif_a_completer');
        });
    }

    public function down(): void
    {
        Schema::table('verification_kyc', function (Blueprint $table) {
            $table->dropColumn(['chemin_justificatif_activite', 'pieces_a_completer']);
        });
    }
};
