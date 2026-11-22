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
        return $this->entier('reservations_sans_commission');
    }

    /**
     * Delai de reponse du proprietaire a une demande, en heures (regle 9).
     * Fige dans chaque demande a sa creation.
     */
    public function delaiReponseHeures(): int
    {
        return $this->entier('delai_reponse_heures', minimum: 1);
    }

    /**
     * Seuil du remboursement automatique, en heures avant le jour de remise
     * a 00:00 (regle 10). Fige dans chaque demande a sa creation.
     */
    public function delaiAnnulationHeures(): int
    {
        return $this->entier('delai_annulation_heures');
    }

    /**
     * Messagerie : delai avant l'e-mail groupe des messages restes non lus,
     * en minutes.
     */
    public function delaiEmailMessageMinutes(): int
    {
        return $this->entier('delai_email_message_minutes', minimum: 1);
    }

    /**
     * Reglages publics, affiches sur le site (aucun parametre financier).
     *
     * @return array{delai_reponse_heures: int, delai_annulation_heures: int}
     */
    public function reglagesPublics(): array
    {
        return [
            'delai_reponse_heures' => $this->delaiReponseHeures(),
            'delai_annulation_heures' => $this->delaiAnnulationHeures(),
        ];
    }

    /**
     * @throws RuntimeException si le parametre est absent ou invalide
     */
    private function entier(string $cle, int $minimum = 0): int
    {
        $valeur = $this->parametreRepository->valeur($cle);

        if ($valeur === null || ! ctype_digit($valeur) || (int) $valeur < $minimum) {
            throw new RuntimeException("Parametre {$cle} absent ou invalide.");
        }

        return (int) $valeur;
    }
}
