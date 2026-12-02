<?php
use App\Http\Controllers\ScanHistoryController;
use App\Http\Controllers\ScanStatisticsController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
Route :: middleware('auth:sanctum')->group(function(){
    Route:: get('/scans/history',[ScanHistoryController:: class,'index']);
    Route:: get('/scans/statistics',[ScanStatisticsController:: class,'index']);
});
