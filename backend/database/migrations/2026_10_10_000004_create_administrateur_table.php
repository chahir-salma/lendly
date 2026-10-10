<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('administrateur', function (Blueprint $table) {
            $table->id('id_admin');
            $table->string('nom');
            $table->string('email')->unique();
            $table->string('mot_de_passe');
            $table->boolean('actif')->default(true);
            $table->timestamp('date_creation')->useCurrent();
            $table->foreignId('id_role')->constrained('role', 'id_role');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('administrateur');
    }
};
