<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('journal_admin', function (Blueprint $table) {
            $table->id('id_journal');
            $table->string('action');
            $table->string('cible_type')->nullable();
            $table->unsignedBigInteger('cible_id')->nullable();
            $table->text('details')->nullable();
            $table->string('adresse_ip', 45)->nullable();
            $table->timestamp('date_action')->useCurrent();
            $table->foreignId('id_admin')->constrained('administrateur', 'id_admin');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('journal_admin');
    }
};
