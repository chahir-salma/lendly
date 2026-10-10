<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categorie', function (Blueprint $table) {
            $table->id('id_categorie');
            $table->string('nom');
            $table->string('slug')->unique();
            $table->string('icone')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('categorie');
    }
};
