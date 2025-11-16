<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
Route::post('/auth/register', [\App\Http\Controllers\AuthController::class, 'register']);
Route::post('/auth/login', [\App\Http\Controllers\AuthController::class, 'login']);

Route::get('/docs', function () {
    return redirect('/api/documentation');
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [\App\Http\Controllers\AuthController::class, 'me']);
    Route::post('/auth/logout', [\App\Http\Controllers\AuthController::class, 'logout']);
    Route::apiResource('pets', \App\Http\Controllers\PetController::class);
    Route::apiResource('services', \App\Http\Controllers\ServiceController::class);
    Route::apiResource('appointments', \App\Http\Controllers\AppointmentController::class);
});
