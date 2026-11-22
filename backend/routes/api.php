<?php

use App\Http\Controllers\AnnonceController;
use App\Http\Controllers\AnnoncePhotoController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategorieController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\DisponibiliteController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfilController;
use App\Http\Controllers\ReglageController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\SecteurActiviteController;
use App\Http\Controllers\VerificationIdentiteController;
use App\Http\Middleware\CompteActif;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('categories', [CategorieController::class, 'index']);
    Route::get('secteurs', [SecteurActiviteController::class, 'index']);
    Route::get('reglages', [ReglageController::class, 'index']);
    Route::get('annonces', [AnnonceController::class, 'index']);
    Route::get('annonces/{annonce}', [AnnonceController::class, 'show']);
    Route::get('annonces/{annonce}/disponibilites', [DisponibiliteController::class, 'index']);
    Route::get('annonces/{annonce}/suggestions', [AnnonceController::class, 'suggestions']);
    Route::post('contact', [ContactController::class, 'store'])->middleware('throttle:contact');

    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::post('forgot-password', [AuthController::class, 'motDePasseOublie'])->middleware('throttle:login');
    Route::post('reset-password', [AuthController::class, 'reinitialiserMotDePasse'])->middleware('throttle:login');

    Route::middleware(['auth:sanctum', CompteActif::class])->group(function () {
        Route::get('profil', [ProfilController::class, 'show']);

        Route::get('notifications', [NotificationController::class, 'index']);
        Route::get('notifications/non-lues', [NotificationController::class, 'nonLues']);
        Route::post('notifications/tout-lire', [NotificationController::class, 'toutMarquerLu']);
        Route::post('notifications/{notification}/lue', [NotificationController::class, 'marquerLue']);

        Route::get('conversations', [ConversationController::class, 'index']);
        Route::get('messages/non-lus', [ConversationController::class, 'nonLus']);
        Route::get('annonces/{annonce}/conversation', [ConversationController::class, 'pourAnnonce']);
        Route::post('annonces/{annonce}/conversations', [ConversationController::class, 'store'])->middleware('throttle:messages');
        Route::get('conversations/{conversation}', [ConversationController::class, 'show']);
        Route::get('conversations/{conversation}/messages', [ConversationController::class, 'messages']);
        Route::post('conversations/{conversation}/messages', [ConversationController::class, 'envoyer'])->middleware('throttle:messages');
        Route::post('conversations/{conversation}/lire', [ConversationController::class, 'lire']);
        Route::get('verification', [VerificationIdentiteController::class, 'show']);
        Route::post('verification', [VerificationIdentiteController::class, 'store'])->middleware('throttle:10,1');
        Route::put('profil', [ProfilController::class, 'update']);
        Route::post('profil/mot-de-passe', [ProfilController::class, 'changePassword']);
        Route::post('profil/photo', [ProfilController::class, 'uploadPhoto']);

        Route::get('mes-annonces', [AnnonceController::class, 'mesAnnonces']);
        Route::post('annonces', [AnnonceController::class, 'store']);
        Route::put('annonces/{annonce}', [AnnonceController::class, 'update']);
        Route::delete('annonces/{annonce}', [AnnonceController::class, 'destroy']);

        Route::post('annonces/{annonce}/reservations', [ReservationController::class, 'store']);
        Route::get('mes-reservations', [ReservationController::class, 'mesReservations']);
        Route::get('demandes-recues', [ReservationController::class, 'demandesRecues']);
        Route::post('reservations/{reservation}/accepter', [ReservationController::class, 'accepter']);
        Route::post('reservations/{reservation}/refuser', [ReservationController::class, 'refuser']);
        Route::post('reservations/{reservation}/annuler', [ReservationController::class, 'annuler']);

        Route::post('annonces/{annonce}/disponibilites', [DisponibiliteController::class, 'store']);
        Route::delete('annonces/{annonce}/disponibilites/{disponibilite}', [DisponibiliteController::class, 'destroy']);

        Route::post('annonces/{annonce}/photos', [AnnoncePhotoController::class, 'store']);
        Route::delete('annonces/{annonce}/photos/{photo}', [AnnoncePhotoController::class, 'destroy']);
        Route::post('annonces/{annonce}/photos/{photo}/principale', [AnnoncePhotoController::class, 'definirPrincipale']);
    });
});
