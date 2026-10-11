<?php

namespace App\Http\Controllers;

use App\Http\Requests\Annonce\TelechargerPhotoAnnonceRequest;
use App\Http\Resources\PhotoResource;
use App\Models\Annonce;
use App\Models\Photo;
use App\Services\PhotoService;
use Illuminate\Http\JsonResponse;

class AnnoncePhotoController extends Controller
{
    public function __construct(private readonly PhotoService $photoService) {}

    public function store(TelechargerPhotoAnnonceRequest $request, Annonce $annonce): JsonResponse
    {
        $this->authorize('update', $annonce);

        $photo = $this->photoService->uploader($annonce, $request->file('photo'));

        return (new PhotoResource($photo))->response()->setStatusCode(201);
    }

    public function destroy(Annonce $annonce, Photo $photo): JsonResponse
    {
        $this->authorize('update', $annonce);
        abort_if($photo->id_annonce !== $annonce->id_annonce, 404);

        $this->photoService->supprimer($photo);

        return response()->json(null, 204);
    }

    public function definirPrincipale(Annonce $annonce, Photo $photo): JsonResponse
    {
        $this->authorize('update', $annonce);
        abort_if($photo->id_annonce !== $annonce->id_annonce, 404);

        $photo = $this->photoService->definirPrincipale($annonce, $photo);

        return (new PhotoResource($photo))->response();
    }
}
