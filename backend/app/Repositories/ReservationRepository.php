<?php

namespace App\Repositories;

use App\Enums\StatutReservation;
use App\Models\Reservation;
use App\Repositories\Contracts\ReservationRepositoryInterface;

class ReservationRepository implements ReservationRepositoryInterface
{
    public function existeSurPeriode(int $idAnnonce, string $dateDebut, string $dateFin, array $statuts): bool
    {
        // Deux periodes [a, b] et [c, d] se chevauchent si a <= d et c <= b.
        return Reservation::query()
            ->where('id_annonce', $idAnnonce)
            ->whereIn('statut', array_map(fn (StatutReservation $statut) => $statut->value, $statuts))
            ->whereDate('date_debut', '<=', $dateFin)
            ->whereDate('date_fin', '>=', $dateDebut)
            ->exists();
    }
}
