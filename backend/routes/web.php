<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/r/{code}', \App\Http\Controllers\RedirectController::class);

// Le middleware d'authentification cherche une route nommée « login »
// pour les requêtes non-JSON non authentifiées : on la définit vers le
// frontend (sans elle, ces requêtes lèvent une 500 RouteNotFound).
Route::get('/login', function () {
    return redirect()->away(rtrim((string) env('FRONTEND_URL', 'http://localhost:5173'), '/').'/login');
})->name('login');
