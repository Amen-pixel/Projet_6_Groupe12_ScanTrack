<?php
/*
 * À AJOUTER dans backend/routes/api.php.
 * Ne remplace pas tout le fichier api.php : conserve les routes déjà présentes.
 */

use App\Http\Controllers\ScanHistoryController;
use App\Http\Controllers\ScanStatisticsController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/scans/history', [ScanHistoryController::class, 'index']);
    Route::get('/scans/statistics', [ScanStatisticsController::class, 'index']);
});
