<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\QrCodeController;
use App\Http\Controllers\Api\QrManageController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Routes publiques d'authentification
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
});

// Routes protégées par Sanctum
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });

    // Mise à jour du profil
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::patch('/profile', [ProfileController::class, 'update']);

    // Création de QR code lié à l'utilisateur connecté
    Route::post('/qr', [QrCodeController::class, 'store']);

    // Gestion / consultation des QR codes de l'utilisateur connecté
    Route::get('/qr', [QrManageController::class, 'index']);
    Route::get('/qr/{id}', [QrManageController::class, 'show']);
    Route::patch('/qr/{id}', [QrManageController::class, 'update']);
});