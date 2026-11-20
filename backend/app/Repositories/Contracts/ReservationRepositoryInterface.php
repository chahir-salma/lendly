<?php

namespace App\Repositories\Contracts;

use App\Enums\StatutReservation;

interface ReservationRepositoryInterface
{
    /**
     * Vrai si une reservation de l'annonce, dans l'un des statuts donnes,
     * chevauche la periode [dateDebut, dateFin].
     *
     * @param  StatutReservation[]  $statuts
     */
    public function existeSurPeriode(int $idAnnonce, string $dateDebut, string $dateFin, array $statuts): bool;
}
