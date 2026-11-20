<?php

namespace App\Http\Controllers;

use App\Enums\StatutAnnonce;
use App\Http\Requests\Reservation\DemanderReservationRequest;
use App\Http\Resources\ReservationResource;
use App\Models\Annonce;
use App\Services\ReservationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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

    public function mesReservations(Request $request): JsonResponse
    {
        return ReservationResource::collection($this->reservationService->mesReservations($request->user()))->response();
    }
}
