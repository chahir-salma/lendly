<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('message', function (Blueprint $table) {
            $table->id('id_message');
            $table->text('contenu');
            $table->timestamp('date_envoi')->useCurrent();
            $table->timestamp('lu_le')->nullable();
            $table->foreignId('id_conversation')->constrained('conversation', 'id_conversation');
            $table->foreignId('id_expediteur')->constrained('utilisateur', 'id_utilisateur');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('message');
    }
};
