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
     * proprietaire (regle de gestion 11).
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
}
