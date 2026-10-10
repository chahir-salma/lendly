<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('badge', function (Blueprint $table) {
            $table->id('id_badge');
            $table->string('nom');
            $table->string('description')->nullable();
            $table->string('icone')->nullable();
            $table->string('regle');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('badge');
    }
};
