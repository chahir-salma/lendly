<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('photo', function (Blueprint $table) {
            $table->string('chemin_miniature')->nullable()->after('chemin');
            $table->string('chemin_moyenne')->nullable()->after('chemin_miniature');
        });
    }

    public function down(): void
    {
        Schema::table('photo', function (Blueprint $table) {
            $table->dropColumn(['chemin_miniature', 'chemin_moyenne']);
        });
    }
};
