<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/r/{code}', \App\Http\Controllers\RedirectController::class);

// Consentement localisation puis redirection (lien / WhatsApp).
// GET = « continuer sans partager » (fonctionne aussi sans JavaScript).
Route::match(['GET', 'POST'], '/r/{code}/confirm', [\App\Http\Controllers\RedirectController::class, 'confirm'])
    ->middleware('throttle:60,1');

// Position GPS partagée depuis les pages texte/WiFi (mise à jour du scan déjà enregistré)
Route::post('/r/{code}/geo', [\App\Http\Controllers\RedirectController::class, 'geo'])
    ->middleware('throttle:30,1');

// Le middleware d'authentification cherche une route nommée « login »
// pour les requêtes non-JSON non authentifiées : on la définit vers le
// frontend (sans elle, ces requêtes lèvent une 500 RouteNotFound).
Route::get('/login', function () {
    return redirect()->away(rtrim((string) env('FRONTEND_URL', 'http://localhost:5173'), '/').'/login');
})->name('login');
