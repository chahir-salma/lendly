<?php

namespace App\Repositories\Contracts;

use App\Enums\StatutReservation;
use App\Models\Reservation;
use Illuminate\Database\Eloquent\Collection;

interface ReservationRepositoryInterface
{
    public function create(array $donnees): Reservation;

    public function update(Reservation $reservation, array $donnees): Reservation;

    /** Relit la reservation en la verrouillant jusqu'a la fin de la transaction. */
    public function verrouiller(Reservation $reservation): Reservation;

    /**
     * Demandes en attente de l'annonce qui chevauchent la periode, sauf
     * la reservation exclue.
     */
    public function enAttenteChevauchant(int $idAnnonce, string $dateDebut, string $dateFin, int $idExclu): Collection;

    /**
     * Demandes en attente sur une annonce, ou sur toutes les annonces d'un
     * proprietaire.
     */
    public function enAttenteSurAnnonces(?int $idAnnonce = null, ?int $idProprietaire = null): Collection;

    /** Demandes en attente envoyees par un emprunteur. */
    public function enAttenteDeLEmprunteur(int $idEmprunteur): Collection;

    /** Demandes en attente dont la date limite de reponse est depassee. */
    public function enAttenteEchues(\DateTimeInterface $maintenant): Collection;

    /**
     * Passe en masse les reservations d'un statut a un autre selon une
     * condition de date ; renvoie le nombre de lignes modifiees.
     */
    public function basculerStatut(StatutReservation $de, StatutReservation $vers, string $colonneDate, string $operateur, string $date): int;

    /**
     * Nombre de reservations des annonces d'un proprietaire dans les statuts donnes.
     *
     * @param  StatutReservation[]  $statuts
     */
    public function compterPourProprietaire(int $idProprietaire, array $statuts): int;

    /** Reservations recues sur les annonces d'un proprietaire. */
    public function parProprietaire(int $idProprietaire): Collection;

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
