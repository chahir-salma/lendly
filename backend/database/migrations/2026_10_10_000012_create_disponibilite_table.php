<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('disponibilite', function (Blueprint $table) {
            $table->id('id_disponibilite');
            $table->date('date_debut');
            $table->date('date_fin');
            $table->foreignId('id_annonce')->constrained('annonce', 'id_annonce');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('disponibilite');
    }
};
