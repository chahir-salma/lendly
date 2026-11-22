<?php

namespace App\Http\Controllers;

use App\Enums\StatutAnnonce;
use App\Http\Requests\Reservation\DemanderReservationRequest;
use App\Http\Resources\ReservationResource;
use App\Models\Annonce;
use App\Models\Reservation;
use App\Services\ReservationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ReservationController extends Controller
{
    public function __construct(private readonly ReservationService $reservationService) {}

    public function store(DemanderReservationRequest $request, Annonce $annonce): JsonResponse
    {
        // Seule une annonce publiee peut etre reservee (RG 7).
        abort_if($annonce->statut !== StatutAnnonce::Publiee, 404);

        $reservation = $this->reservationService->demander($annonce, $request->user(), $request->validated());
        $reservation->load(['annonce.photos', 'annonce.proprietaire']);

        return (new ReservationResource($reservation))->response()->setStatusCode(201);
    }

    public function demandesRecues(Request $request): JsonResponse
    {
        return ReservationResource::collection($this->reservationService->demandesRecues($request->user()))
            ->additional(['offre_lancement' => $this->reservationService->offreLancement($request->user())])
            ->response();
    }

    public function accepter(Reservation $reservation): JsonResponse
    {
        Gate::authorize('repondre', $reservation);

        $reservation = $this->reservationService->accepter($reservation);

        return (new ReservationResource($reservation->load(['annonce.photos', 'emprunteur'])))->response();
    }

    public function refuser(Reservation $reservation): JsonResponse
    {
        Gate::authorize('repondre', $reservation);

        $reservation = $this->reservationService->refuser($reservation);

        return (new ReservationResource($reservation->load(['annonce.photos', 'emprunteur'])))->response();
    }

    public function annuler(Request $request, Reservation $reservation): JsonResponse
    {
        Gate::authorize('annuler', $reservation);

        $resultat = $this->reservationService->annuler($reservation, $request->user());
        $reservation = $resultat['reservation']->load(['annonce.photos', 'annonce.proprietaire', 'emprunteur'])->loadExists('litiges');

        return (new ReservationResource($reservation))
            ->additional(['consequence' => $resultat['consequence']])
            ->response();
    }

    public function mesReservations(Request $request): JsonResponse
    {
        return ReservationResource::collection($this->reservationService->mesReservations($request->user()))->response();
    }
}
