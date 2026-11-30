<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProfileController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Routes publiques d'authentification
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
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

    // Mise à jour du profil (jalon du 5 déc)
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::patch('/profile', [ProfileController::class, 'update']);
});

use App\Http\Controllers\Api\QrCodeController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/qr', [QrCodeController::class, 'store'])->middleware('auth:sanctum');

// Gestion des QR : liste, détail, modification (binôme 3)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/qr', [\App\Http\Controllers\Api\QrManageController::class, 'index']);
    Route::get('/qr/{id}', [\App\Http\Controllers\Api\QrManageController::class, 'show']);
    Route::patch('/qr/{id}', [\App\Http\Controllers\Api\QrManageController::class, 'update']);
});

