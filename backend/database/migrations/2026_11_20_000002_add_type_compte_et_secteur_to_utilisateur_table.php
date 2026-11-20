<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('utilisateur', function (Blueprint $table) {
            $table->string('type_compte', 20)->default('particulier')->after('ville');
            $table->foreignId('id_secteur')->nullable()->after('type_compte')
                ->constrained('secteur_activite', 'id_secteur');
        });
    }

    public function down(): void
    {
        Schema::table('utilisateur', function (Blueprint $table) {
            $table->dropConstrainedForeignId('id_secteur');
            $table->dropColumn('type_compte');
        });
    }
};
