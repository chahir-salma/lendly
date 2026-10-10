<?php

namespace App\Http\Controllers;

use App\Http\Requests\Auth\ChangerMotDePasseRequest;
use App\Http\Requests\Auth\MiseAJourProfilRequest;
use App\Http\Requests\Auth\TelechargerPhotoRequest;
use App\Http\Resources\UtilisateurResource;
use App\Services\ProfilService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfilController extends Controller
{
    public function __construct(private readonly ProfilService $profilService) {}

    public function show(Request $request): JsonResponse
    {
        $utilisateur = $this->profilService->getProfile($request->user());

        return (new UtilisateurResource($utilisateur))->response();
    }

    public function update(MiseAJourProfilRequest $request): JsonResponse
    {
        $utilisateur = $this->profilService->updateProfile($request->user(), $request->validated());

        return (new UtilisateurResource($utilisateur))->response();
    }

    public function changePassword(ChangerMotDePasseRequest $request): JsonResponse
    {
        $this->profilService->changePassword($request->user(), $request->validated());

        return response()->json([
            'message' => 'Mot de passe modifie avec succes.',
        ]);
    }

    public function uploadPhoto(TelechargerPhotoRequest $request): JsonResponse
    {
        $utilisateur = $this->profilService->uploadPhoto($request->user(), $request->file('photo'));

        return (new UtilisateurResource($utilisateur))->response();
    }
}
