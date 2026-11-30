<?php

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
