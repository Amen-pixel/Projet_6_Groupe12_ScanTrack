<?php

use App\Http\Controllers\ScanHistoryController;
use App\Http\Controllers\ScanStatisticsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\QrCodeController;
use App\Http\Controllers\Api\QrManageController;
use App\Http\Controllers\Api\ScanController;
use App\Http\Controllers\DashboardController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Routes publiques
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Routes protegees
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Authentification
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });

    // Profil
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::patch('/profile', [ProfileController::class, 'update']);

    // Tableau de bord
    Route::get('/dashboard/stats', [DashboardController::class, 'getStats']);

    // Historique et statistiques de ton module
    Route::get('/scans/history', [ScanHistoryController::class, 'index']);
    Route::get('/scans/statistics', [ScanStatisticsController::class, 'index']);

    // API scans de l'equipe
    Route::get('/scans', [ScanController::class, 'index']);
    Route::get('/scans/stats', [ScanController::class, 'stats']);
    Route::get('/scans/zones', [ScanController::class, 'zones']);

    // QR codes
    Route::get('/qr', [QrManageController::class, 'index']);
    Route::post('/qr', [QrCodeController::class, 'store']);
    Route::get('/qr/{id}', [QrManageController::class, 'show']);
    Route::patch('/qr/{id}', [QrManageController::class, 'update']);
});
