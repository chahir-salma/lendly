<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Back-office (Filament) :
 * - connexion des administrateurs : "se souvenir de moi" et double
 *   authentification par application (secret et codes de secours chiffres) ;
 * - les trois roles (regle de gestion 20).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('administrateur', function (Blueprint $table) {
            $table->rememberToken()->after('mot_de_passe');
            $table->text('app_authentication_secret')->nullable()->after('remember_token');
            $table->text('app_authentication_recovery_codes')->nullable()->after('app_authentication_secret');
        });

        DB::table('role')->insertOrIgnore([
            ['nom' => 'super_admin', 'description' => 'Tous les droits, dont les comptes administrateurs et le journal.'],
            ['nom' => 'moderateur', 'description' => 'Annonces, vérification d’identité, catégories et secteurs.'],
            ['nom' => 'support', 'description' => 'Consultation des utilisateurs, blocage et déblocage.'],
        ]);
    }

    public function down(): void
    {
        Schema::table('administrateur', function (Blueprint $table) {
            $table->dropColumn(['remember_token', 'app_authentication_secret', 'app_authentication_recovery_codes']);
        });
    }
};
