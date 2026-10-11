<?php

namespace App\Http\Controllers;

use App\Http\Requests\Annonce\CreerAnnonceRequest;
use App\Http\Requests\Annonce\ModifierAnnonceRequest;
use App\Http\Resources\AnnonceResource;
use App\Models\Annonce;
use App\Services\AnnonceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnnonceController extends Controller
{
    public function __construct(private readonly AnnonceService $annonceService) {}

    public function store(CreerAnnonceRequest $request): JsonResponse
    {
        $annonce = $this->annonceService->creer($request->validated(), $request->user());
        $annonce->load(['categorie', 'photos', 'proprietaire']);

        return (new AnnonceResource($annonce))->response()->setStatusCode(201);
    }

    public function mesAnnonces(Request $request): JsonResponse
    {
        $annonces = $this->annonceService->mesAnnonces($request->user())->load(['categorie', 'photos']);

        return AnnonceResource::collection($annonces)->response();
    }

    public function update(ModifierAnnonceRequest $request, Annonce $annonce): JsonResponse
    {
        $this->authorize('update', $annonce);

        $annonce = $this->annonceService->modifier($annonce, $request->validated());
        $annonce->load(['categorie', 'photos', 'proprietaire']);

        return (new AnnonceResource($annonce))->response();
    }

    public function destroy(Annonce $annonce): JsonResponse
    {
        $this->authorize('delete', $annonce);

        $this->annonceService->supprimer($annonce);

        return response()->json(null, 204);
    }
}
