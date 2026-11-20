<?php

namespace App\Http\Controllers;

use App\Enums\StatutAnnonce;
use App\Http\Requests\Disponibilite\AjouterDisponibiliteRequest;
use App\Http\Resources\DisponibiliteResource;
use App\Models\Annonce;
use App\Models\Disponibilite;
use App\Services\DisponibiliteService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class DisponibiliteController extends Controller
{
    public function __construct(private readonly DisponibiliteService $disponibiliteService) {}

    public function index(Request $request, Annonce $annonce): JsonResponse
    {
        $estProprietaire = $request->user()?->id_utilisateur === $annonce->id_proprietaire;

        abort_if($annonce->statut !== StatutAnnonce::Publiee && ! $estProprietaire, 404);

        return DisponibiliteResource::collection($this->disponibiliteService->lister($annonce))->response();
    }

    public function store(AjouterDisponibiliteRequest $request, Annonce $annonce): JsonResponse
    {
        $disponibilite = $this->disponibiliteService->ajouter($annonce, $request->validated());

        return (new DisponibiliteResource($disponibilite))->response()->setStatusCode(201);
    }

    public function destroy(Annonce $annonce, Disponibilite $disponibilite): JsonResponse
    {
        Gate::authorize('update', $annonce);
        abort_if($disponibilite->id_annonce !== $annonce->id_annonce, 404);

        $this->disponibiliteService->supprimer($disponibilite);

        return response()->json(null, 204);
    }
}
