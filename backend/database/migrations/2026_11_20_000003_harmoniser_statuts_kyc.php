<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Statuts KYC harmonises sur non_verifie / en_attente / verifie /
 * a_completer (utilisateur.statut_kyc et verification_kyc.statut).
 * "refuse" devient "a_completer" (pieces a renvoyer, pas de refus
 * definitif) et "valide" devient "verifie". La colonne motif_refus est
 * renommee motif_a_completer en coherence.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('utilisateur')->where('statut_kyc', 'refuse')->update(['statut_kyc' => 'a_completer']);

        DB::table('verification_kyc')->where('statut', 'refuse')->update(['statut' => 'a_completer']);
        DB::table('verification_kyc')->where('statut', 'valide')->update(['statut' => 'verifie']);

        Schema::table('verification_kyc', function (Blueprint $table) {
            $table->renameColumn('motif_refus', 'motif_a_completer');
        });
    }

    public function down(): void
    {
        Schema::table('verification_kyc', function (Blueprint $table) {
            $table->renameColumn('motif_a_completer', 'motif_refus');
        });

        DB::table('verification_kyc')->where('statut', 'verifie')->update(['statut' => 'valide']);
        DB::table('verification_kyc')->where('statut', 'a_completer')->update(['statut' => 'refuse']);

        DB::table('utilisateur')->where('statut_kyc', 'a_completer')->update(['statut_kyc' => 'refuse']);
    }
};
