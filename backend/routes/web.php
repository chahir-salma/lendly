<?php

use App\Http\Controllers\Admin\PieceKycController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Back-office : consultation d'une piece d'identite (URL signee et
// temporaire ; session administrateur verifiee dans le controleur).
Route::get('/admin/pieces-kyc/{dossier}/{piece}', PieceKycController::class)
    ->middleware('signed')
    ->name('admin.kyc.piece');
