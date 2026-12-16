<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('scans', function (Blueprint $table) {
            // Précision GPS en mètres (null si géolocalisation IP ou refusée)
            $table->unsignedInteger('accuracy')->nullable()->after('longitude');
            // Source des coordonnées : 'gps' (partagée avec accord) ou 'ip' (ville approximative)
            $table->string('geo_source', 10)->nullable()->after('accuracy');
        });
    }

    public function down(): void
    {
        Schema::table('scans', function (Blueprint $table) {
            $table->dropColumn(['accuracy', 'geo_source']);
        });
    }
};
