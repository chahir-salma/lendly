<?php

namespace App\Services;

use App\Enums\StatutReservation;
use App\Enums\TypeOffre;
use App\Models\Annonce;
use App\Models\Reservation;
use App\Models\Utilisateur;
use App\Repositories\Contracts\DisponibiliteRepositoryInterface;
use App\Repositories\Contracts\ReservationRepositoryInterface;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Cycle de vie des reservations (etape 4). Les autorisations "qui peut
 * faire quoi" sont dans ReservationPolicy ; ce service porte les regles
 * metier sur les dates, les prix et les statuts.
 */
class ReservationService
{
    public function __construct(
        private readonly ReservationRepositoryInterface $reservationRepository,
        private readonly DisponibiliteRepositoryInterface $disponibiliteRepository,
        private readonly ParametreService $parametreService,
        private readonly NotificationService $notificationService,
    ) {}

    /**
     * Cree une demande de reservation (statut en_attente).
     *
     * Regles : periode comprise dans une seule plage de disponibilite (RG 8),
     * pas de chevauchement avec une reservation acceptee ou en cours (RG 8),
     * une seule demande en attente par emprunteur et par annonce, prix total
     * = prix par jour x nombre de jours inclusif, taux et montant de la
     * commission figes a la creation (RG 11).
     *
     * @param  array{date_debut: string, date_fin: string}  $donnees
     *
     * @throws ValidationException
     */
    public function demander(Annonce $annonce, Utilisateur $emprunteur, array $donnees): Reservation
    {
        $debut = CarbonImmutable::parse($donnees['date_debut'])->startOfDay();
        $fin = CarbonImmutable::parse($donnees['date_fin'])->startOfDay();
        $dateDebut = $debut->toDateString();
        $dateFin = $fin->toDateString();

        return DB::transaction(function () use ($annonce, $emprunteur, $debut, $fin, $dateDebut, $dateFin) {
            if ($this->reservationRepository->existeEnAttente($emprunteur->id_utilisateur, $annonce->id_annonce)) {
                throw ValidationException::withMessages([
                    'reservation' => ['Vous avez déjà une demande en attente pour cet objet.'],
                ]);
            }

            if (! $this->disponibiliteRepository->contient($annonce->id_annonce, $dateDebut, $dateFin)) {
                throw ValidationException::withMessages([
                    'date_debut' => ['Ces dates ne sont pas comprises dans une période de disponibilité de l’objet.'],
                ]);
            }

            if ($this->reservationRepository->existeSurPeriode($annonce->id_annonce, $dateDebut, $dateFin, DisponibiliteService::STATUTS_BLOQUANTS)) {
                throw ValidationException::withMessages([
                    'date_debut' => ['L’objet est déjà réservé sur une partie de ces dates.'],
                ]);
            }

            $nombreJours = (int) $debut->diffInDays($fin) + 1;
            $prixParJour = $annonce->type_offre === TypeOffre::Pret ? 0.0 : (float) $annonce->prix_par_jour;
            $prixTotal = round($prixParJour * $nombreJours, 2);
            $tauxCommission = $this->parametreService->tauxCommission();

            $reservation = $this->reservationRepository->create([
                'date_debut' => $dateDebut,
                'date_fin' => $dateFin,
                'nombre_jours' => $nombreJours,
                'prix_total' => $prixTotal,
                'taux_commission' => $tauxCommission,
                'montant_commission' => round($prixTotal * $tauxCommission / 100, 2),
                'statut' => StatutReservation::EnAttente,
                'id_emprunteur' => $emprunteur->id_utilisateur,
                'id_annonce' => $annonce->id_annonce,
            ]);

            $this->notificationService->notifier(
                $annonce->id_proprietaire,
                'reservation_demandee',
                'Nouvelle demande de réservation',
                "{$emprunteur->prenom} souhaite réserver « {$annonce->titre} » du {$debut->format('d/m/Y')} au {$fin->format('d/m/Y')}. "
                    .'Vous avez '.config('lendly.delai_reponse_heures').' h pour répondre.',
            );

            return $reservation;
        });
    }

    /** Reservations de l'emprunteur connecte. */
    public function mesReservations(Utilisateur $emprunteur): Collection
    {
        return $this->reservationRepository->parEmprunteur($emprunteur->id_utilisateur);
    }

    /** Periodes deja prises sur une annonce (pour griser le calendrier). */
    public function periodesReservees(Annonce $annonce): Collection
    {
        return $this->reservationRepository->periodesAvenir($annonce->id_annonce, DisponibiliteService::STATUTS_BLOQUANTS);
    }
}
