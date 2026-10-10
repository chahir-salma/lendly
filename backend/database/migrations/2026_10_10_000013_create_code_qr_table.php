<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('code_qr', function (Blueprint $table) {
            $table->id('id_qr');
            $table->string('code')->unique();
            $table->string('statut', 20)->default('genere');
            $table->timestamp('date_generation')->useCurrent();
            $table->timestamp('date_association')->nullable();
            $table->foreignId('id_annonce')->nullable()->unique()->constrained('annonce', 'id_annonce');
            $table->foreignId('id_admin')->constrained('administrateur', 'id_admin');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('code_qr');
    }
};
