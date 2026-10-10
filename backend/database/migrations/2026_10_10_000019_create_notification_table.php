<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notification', function (Blueprint $table) {
            $table->id('id_notification');
            $table->string('type');
            $table->string('titre');
            $table->text('contenu');
            $table->boolean('lue')->default(false);
            $table->timestamp('date_creation')->useCurrent();
            $table->foreignId('id_utilisateur')->constrained('utilisateur', 'id_utilisateur');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notification');
    }
};
