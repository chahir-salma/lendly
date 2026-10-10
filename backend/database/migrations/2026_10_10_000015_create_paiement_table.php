<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('paiement', function (Blueprint $table) {
            $table->id('id_paiement');
            $table->decimal('montant', 10, 2);
            $table->string('statut', 20)->default('initie');
            $table->string('reference_passerelle')->nullable();
            $table->timestamp('date_paiement')->nullable();
            $table->foreignId('id_reservation')->constrained('reservation', 'id_reservation');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('paiement');
    }
};
