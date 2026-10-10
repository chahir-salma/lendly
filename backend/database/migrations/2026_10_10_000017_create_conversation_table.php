<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('conversation', function (Blueprint $table) {
            $table->id('id_conversation');
            $table->timestamp('date_creation')->useCurrent();
            $table->foreignId('id_initiateur')->constrained('utilisateur', 'id_utilisateur');
            $table->foreignId('id_annonce')->constrained('annonce', 'id_annonce');

            $table->unique(['id_annonce', 'id_initiateur']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('conversation');
    }
};
