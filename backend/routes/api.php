<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategorieController;
use App\Http\Controllers\ProfilController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('categories', [CategorieController::class, 'index']);

    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::post('forgot-password', [AuthController::class, 'motDePasseOublie'])->middleware('throttle:login');
    Route::post('reset-password', [AuthController::class, 'reinitialiserMotDePasse'])->middleware('throttle:login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('profil', [ProfilController::class, 'show']);
        Route::put('profil', [ProfilController::class, 'update']);
        Route::post('profil/mot-de-passe', [ProfilController::class, 'changePassword']);
        Route::post('profil/photo', [ProfilController::class, 'uploadPhoto']);
    });
});
