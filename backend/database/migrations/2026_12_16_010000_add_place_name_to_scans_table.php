<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('scans', function (Blueprint $table) {
            // Nom du lieu résolu par géocodage inverse (GPS uniquement), ex. « Rue X, Cotonou, Bénin »
            $table->text('place_name')->nullable()->after('geo_source');
        });
    }

    public function down(): void
    {
        Schema::table('scans', function (Blueprint $table) {
            $table->dropColumn('place_name');
        });
    }
};
