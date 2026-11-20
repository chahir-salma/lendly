<?php

namespace App\Services;

use App\Enums\StatutReservation;
use App\Models\Annonce;
use App\Models\Disponibilite;
use App\Repositories\Contracts\DisponibiliteRepositoryInterface;
use App\Repositories\Contracts\ReservationRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Validation\ValidationException;

/**
 * Plages pendant lesquelles un objet peut etre reserve (regle de gestion
 * 5 et 8 : une reservation doit tenir dans une plage de disponibilite).
 */
class DisponibiliteService
{
    /** Statuts de reservation qui occupent reellement l'objet. */
    public const STATUTS_BLOQUANTS = [StatutReservation::Acceptee, StatutReservation::EnCours];

    public function __construct(
        private readonly DisponibiliteRepositoryInterface $disponibiliteRepository,
        private readonly ReservationRepositoryInterface $reservationRepository,
    ) {}

    public function lister(Annonce $annonce): Collection
    {
        return $this->disponibiliteRepository->avenirParAnnonce($annonce->id_annonce);
    }

    /**
     * @param  array{date_debut: string, date_fin: string}  $donnees
     *
     * @throws ValidationException si la plage chevauche une plage existante
     */
    public function ajouter(Annonce $annonce, array $donnees): Disponibilite
    {
        // Pas de plages qui se chevauchent : le calendrier reste lisible et
        // "une reservation tient dans une seule plage" reste non ambigu.
        if ($this->disponibiliteRepository->chevauche($annonce->id_annonce, $donnees['date_debut'], $donnees['date_fin'])) {
            throw ValidationException::withMessages([
                'date_debut' => ['Cette période chevauche une disponibilité existante.'],
            ]);
        }

        return $this->disponibiliteRepository->create([
            'date_debut' => $donnees['date_debut'],
            'date_fin' => $donnees['date_fin'],
            'id_annonce' => $annonce->id_annonce,
        ]);
    }

    /**
     * @throws ValidationException si une reservation acceptee ou en cours tombe dans la plage
     */
    public function supprimer(Disponibilite $disponibilite): void
    {
        $reservationDansLaPlage = $this->reservationRepository->existeSurPeriode(
            $disponibilite->id_annonce,
            $disponibilite->date_debut->toDateString(),
            $disponibilite->date_fin->toDateString(),
            self::STATUTS_BLOQUANTS,
        );

        if ($reservationDansLaPlage) {
            throw ValidationException::withMessages([
                'disponibilite' => ['Impossible de supprimer cette période : une réservation acceptée s’y trouve.'],
            ]);
        }

        $this->disponibiliteRepository->delete($disponibilite);
    }
}
