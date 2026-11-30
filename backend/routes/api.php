<?php

use App\Http\Controllers\Api\QrCodeController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/qr', [QrCodeController::class, 'store'])->middleware('auth:sanctum');
