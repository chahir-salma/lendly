<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mouvement_wallet', function (Blueprint $table) {
            $table->id('id_mouvement');
            $table->string('type', 10);
            $table->decimal('montant', 10, 2);
            $table->string('libelle')->nullable();
            $table->decimal('solde_apres', 10, 2);
            $table->timestamp('date_mouvement')->useCurrent();
            $table->foreignId('id_wallet')->constrained('wallet', 'id_wallet');
            $table->foreignId('id_reservation')->nullable()->constrained('reservation', 'id_reservation');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mouvement_wallet');
    }
};
