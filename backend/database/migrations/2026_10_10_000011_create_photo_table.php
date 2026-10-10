<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('photo', function (Blueprint $table) {
            $table->id('id_photo');
            $table->string('chemin');
            $table->unsignedInteger('ordre')->default(0);
            $table->boolean('est_principale')->default(false);
            $table->foreignId('id_annonce')->constrained('annonce', 'id_annonce');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('photo');
    }
};
