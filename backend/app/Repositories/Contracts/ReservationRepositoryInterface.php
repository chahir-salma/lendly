<?php

namespace App\Repositories\Contracts;

use App\Enums\StatutReservation;
use App\Models\Reservation;
use Illuminate\Database\Eloquent\Collection;

interface ReservationRepositoryInterface
{
    public function create(array $donnees): Reservation;

    /**
     * Vrai si une reservation de l'annonce, dans l'un des statuts donnes,
     * chevauche la periode [dateDebut, dateFin].
     *
     * @param  StatutReservation[]  $statuts
     */
    public function existeSurPeriode(int $idAnnonce, string $dateDebut, string $dateFin, array $statuts): bool;

    /** Vrai si l'emprunteur a deja une demande en attente sur cette annonce. */
    public function existeEnAttente(int $idEmprunteur, int $idAnnonce): bool;

    /**
     * Periodes deja prises (statuts bloquants) a partir d'aujourd'hui.
     *
     * @param  StatutReservation[]  $statuts
     */
    public function periodesAvenir(int $idAnnonce, array $statuts): Collection;

    /** Reservations faites par un emprunteur, les plus recentes d'abord. */
    public function parEmprunteur(int $idEmprunteur): Collection;
}
