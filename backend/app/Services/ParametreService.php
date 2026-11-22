<?php

namespace App\Services;

use App\Repositories\Contracts\ParametreRepositoryInterface;
use RuntimeException;

/** Lecture des parametres metier (table "parametre"). */
class ParametreService
{
    public function __construct(private readonly ParametreRepositoryInterface $parametreRepository) {}

    /**
     * Taux de commission en pourcentage (ex. 15.0), preleve sur le
     * proprietaire (regle de gestion 11). Valeur provisoire, a confirmer
     * avec le client.
     *
     * @throws RuntimeException si le parametre est absent ou invalide
     */
    public function tauxCommission(): float
    {
        $valeur = $this->parametreRepository->valeur('taux_commission');

        if ($valeur === null || ! is_numeric($valeur) || (float) $valeur < 0 || (float) $valeur > 100) {
            throw new RuntimeException('Parametre taux_commission absent ou invalide.');
        }

        return (float) $valeur;
    }

    /**
     * Offre de lancement : nombre de premieres reservations de chaque
     * proprietaire sans commission.
     *
     * @throws RuntimeException si le parametre est absent ou invalide
     */
    public function reservationsSansCommission(): int
    {
        $valeur = $this->parametreRepository->valeur('reservations_sans_commission');

        if ($valeur === null || ! ctype_digit($valeur)) {
            throw new RuntimeException('Parametre reservations_sans_commission absent ou invalide.');
        }

        return (int) $valeur;
    }
}
