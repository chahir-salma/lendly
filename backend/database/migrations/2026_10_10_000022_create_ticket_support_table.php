<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ticket_support', function (Blueprint $table) {
            $table->id('id_ticket');
            $table->string('sujet');
            $table->text('message');
            $table->string('statut', 20)->default('ouvert');
            $table->text('reponse')->nullable();
            $table->timestamp('date_creation')->useCurrent();
            $table->timestamp('date_reponse')->nullable();
            $table->foreignId('id_utilisateur')->constrained('utilisateur', 'id_utilisateur');
            $table->foreignId('id_admin')->nullable()->constrained('administrateur', 'id_admin');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ticket_support');
    }
};
