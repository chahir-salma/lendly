<?php

namespace App\Http\Controllers;

use App\Enums\StatutAnnonce;
use App\Http\Requests\Annonce\CreerAnnonceRequest;
use App\Http\Requests\Annonce\ModifierAnnonceRequest;
use App\Http\Requests\Annonce\RechercherAnnonceRequest;
use App\Http\Resources\AnnonceResource;
use App\Models\Annonce;
use App\Services\AnnonceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnnonceController extends Controller
{
    public function __construct(private readonly AnnonceService $annonceService) {}

    public function index(RechercherAnnonceRequest $request): JsonResponse
    {
        $annonces = $this->annonceService->rechercher($request->validated());

        return AnnonceResource::collection($annonces)->response();
    }

    public function show(Request $request, Annonce $annonce): JsonResponse
    {
        $utilisateur = $request->user();
        $estProprietaire = $utilisateur && $utilisateur->id_utilisateur === $annonce->id_proprietaire;

        abort_if($annonce->statut !== StatutAnnonce::Publiee && ! $estProprietaire, 404);

        $annonce->load([
            'categorie',
            'photos',
            'proprietaire' => fn ($proprietaire) => $proprietaire->withCount('avisRecus')->withAvg('avisRecus', 'note'),
        ]);

        return (new AnnonceResource($annonce))->response();
    }

    public function suggestions(Request $request, Annonce $annonce): JsonResponse
    {
        $estProprietaire = $request->user()?->id_utilisateur === $annonce->id_proprietaire;
        abort_if($annonce->statut !== StatutAnnonce::Publiee && ! $estProprietaire, 404);

        $suggestions = $this->annonceService->suggestions($annonce);

        return response()->json([
            'proprietaire' => AnnonceResource::collection($suggestions['proprietaire']),
            'similaires' => AnnonceResource::collection($suggestions['similaires']),
        ]);
    }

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

        if ($this->annonceService->supprimer($annonce) === 'archivee') {
            return response()->json([
                'resultat' => 'archivee',
                'message' => 'Cette annonce a déjà des réservations ou des messages : elle a été archivée (retirée du site) au lieu d’être supprimée, pour conserver l’historique des échanges.',
            ]);
        }

        return response()->json(null, 204);
    }
}
