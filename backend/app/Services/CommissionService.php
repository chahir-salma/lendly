<?php

namespace App\Services;

use App\Enums\StatutReservation;
use App\Repositories\Contracts\ReservationRepositoryInterface;

/**
 * Commission de la plateforme (regle de gestion 11) et offre de lancement :
 * les N premieres reservations de chaque proprietaire sont sans commission
 * (N = parametre reservations_sans_commission).
 *
 * Comptent dans le quota les reservations acceptees, en cours ou
 * terminees (et payees a l'etape 6) ; une demande refusee, expiree ou
 * annulee ne compte pas.
 */
class CommissionService
{
    /** Statuts qui consomment le quota de l'offre de lancement. */
    public const STATUTS_DU_QUOTA = [StatutReservation::Acceptee, StatutReservation::EnCours, StatutReservation::Terminee];

    public function __construct(
        private readonly ParametreService $parametreService,
        private readonly ReservationRepositoryInterface $reservationRepository,
    ) {}

    /**
     * Etat de l'offre de lancement pour un proprietaire.
     *
     * @return array{quota: int, utilisees: int, restantes: int}
     */
    public function offreLancement(int $idProprietaire): array
    {
        $quota = $this->parametreService->reservationsSansCommission();
        $utilisees = $this->reservationRepository->compterPourProprietaire($idProprietaire, self::STATUTS_DU_QUOTA);

        return ['quota' => $quota, 'utilisees' => $utilisees, 'restantes' => max(0, $quota - $utilisees)];
    }

    /**
     * Commission d'une reservation si elle etait acceptee maintenant. Appelee
     * a l'acceptation (sous verrou du proprietaire) pour la valeur
     * definitive, et pour l'estimation affichee avant.
     *
     * @return array{taux_commission: float, montant_commission: float, offerte: bool}
     */
    public function calculer(int $idProprietaire, float $prixTotal): array
    {
        if ($this->offreLancement($idProprietaire)['restantes'] > 0) {
            return ['taux_commission' => 0.0, 'montant_commission' => 0.0, 'offerte' => true];
        }

        $taux = $this->parametreService->tauxCommission();

        return ['taux_commission' => $taux, 'montant_commission' => round($prixTotal * $taux / 100, 2), 'offerte' => false];
    }
}
