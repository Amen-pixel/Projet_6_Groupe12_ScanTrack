<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('qr_codes', function (Blueprint $table) {
            $table->json('style')->nullable();          // cadre, forme des points, marqueurs, dégradé
            $table->longText('logo_data')->nullable();  // logo au centre (image en base64)
        });
    }

    public function down(): void
    {
        Schema::table('qr_codes', function (Blueprint $table) {
            $table->dropColumn(['style', 'logo_data']);
        });
    }
};
