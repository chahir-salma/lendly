<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('wallet', function (Blueprint $table) {
            $table->id('id_wallet');
            $table->decimal('solde', 10, 2)->default(0);
            $table->timestamp('date_maj')->useCurrent();
            $table->foreignId('id_utilisateur')->unique()->constrained('utilisateur', 'id_utilisateur');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('wallet');
    }
};
