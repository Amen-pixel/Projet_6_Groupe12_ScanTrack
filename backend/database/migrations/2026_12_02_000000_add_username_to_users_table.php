<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 30)->nullable()->unique()->after('name');
        });

        // Donne un nom d'utilisateur aux comptes déjà créés
        DB::table('users')->orderBy('id')->get()->each(function ($user) {
            $base = Str::slug(explode('@', $user->email)[0], '_') ?: 'user';
            DB::table('users')->where('id', $user->id)->update([
                'username' => Str::limit($base, 24, '').$user->id,
            ]);
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('username');
        });
    }
};
