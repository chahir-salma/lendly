<?php

namespace App\Support;

/**
 * Confidentialite de la position des annonces : l'API publique ne renvoie
 * que des valeurs approximatives (environ 300 m), la position exacte etant
 * reservee au proprietaire et a l'emprunteur d'une reservation acceptee.
 */
final class Localisation
{
    /** Pas de la grille en degres : 0,003 degre de latitude = environ 330 m. */
    public const PAS_DEGRES = 0.003;

    /** Pas d'arrondi des distances affichees, en km. */
    public const PAS_DISTANCE_KM = 0.5;

    /** Coordonnee ramenee au point le plus proche de la grille (~300 m). */
    public static function arrondir(mixed $coordonnee): ?float
    {
        if ($coordonnee === null || $coordonnee === '') {
            return null;
        }

        return round(round((float) $coordonnee / self::PAS_DEGRES) * self::PAS_DEGRES, 4);
    }

    /**
     * Distance arrondie au demi-kilometre : une distance trop precise,
     * calculee depuis plusieurs points, permettrait de retrouver la
     * position exacte.
     */
    public static function arrondirDistance(mixed $distanceKm): ?float
    {
        if ($distanceKm === null) {
            return null;
        }

        return round((float) $distanceKm / self::PAS_DISTANCE_KM) * self::PAS_DISTANCE_KM;
    }
}
