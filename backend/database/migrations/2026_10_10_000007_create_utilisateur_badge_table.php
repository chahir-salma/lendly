<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('utilisateur_badge', function (Blueprint $table) {
            $table->foreignId('id_utilisateur')->constrained('utilisateur', 'id_utilisateur');
            $table->foreignId('id_badge')->constrained('badge', 'id_badge');
            $table->timestamp('date_obtention')->useCurrent();
            $table->primary(['id_utilisateur', 'id_badge']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('utilisateur_badge');
    }
};
