<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reservation', function (Blueprint $table) {
            $table->timestamp('date_reponse')->nullable()->after('date_creation');
            $table->timestamp('date_annulation')->nullable()->after('date_reponse');
            $table->string('annulee_par', 20)->nullable()->after('date_annulation');
        });
    }

    public function down(): void
    {
        Schema::table('reservation', function (Blueprint $table) {
            $table->dropColumn(['date_reponse', 'date_annulation', 'annulee_par']);
        });
    }
};
