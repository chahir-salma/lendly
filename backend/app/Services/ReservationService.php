<?php

namespace App\Services;

use App\Enums\Participant;
use App\Enums\StatutLitige;
use App\Enums\StatutReservation;
use App\Enums\TypeNotification;
use App\Models\Annonce;
use App\Models\Reservation;
use App\Models\Utilisateur;
use App\Repositories\Contracts\AnnonceRepositoryInterface;
use App\Repositories\Contracts\DisponibiliteRepositoryInterface;
use App\Repositories\Contracts\LitigeRepositoryInterface;
use App\Repositories\Contracts\ReservationRepositoryInterface;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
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
        private readonly AnnonceRepositoryInterface $annonceRepository,
        private readonly DisponibiliteRepositoryInterface $disponibiliteRepository,
        private readonly CommissionService $commissionService,
        private readonly UtilisateurRepositoryInterface $utilisateurRepository,
        private readonly NotificationService $notificationService,
        private readonly LitigeRepositoryInterface $litigeRepository,
        private readonly ParametreService $parametreService,
        private readonly MessagerieService $messagerieService,
    ) {}

    /**
     * Cree une demande de reservation (statut en_attente).
     *
     * Regles : periode comprise dans une seule plage de disponibilite (RG 8),
     * pas de chevauchement avec une reservation acceptee ou en cours (RG 8),
     * une seule demande en attente par emprunteur et par annonce, prix total
     * = prix par jour x nombre de jours inclusif, commission estimee (figee
     * a l'acceptation, RG 11). Les delais de reponse et d'annulation en
     * vigueur sont figes dans la demande (table parametre).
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
            $prixTotal = round((float) $annonce->prix_par_jour * $nombreJours, 2);
            // Estimation : la commission definitive est calculee a l'acceptation.
            $commission = $this->commissionService->calculer($annonce->id_proprietaire, $prixTotal);
            $delaiReponse = $this->parametreService->delaiReponseHeures();

            $reservation = $this->reservationRepository->create([
                'date_debut' => $dateDebut,
                'date_fin' => $dateFin,
                'nombre_jours' => $nombreJours,
                'prix_total' => $prixTotal,
                'taux_commission' => $commission['taux_commission'],
                'montant_commission' => $commission['montant_commission'],
                'statut' => StatutReservation::EnAttente,
                'date_limite_reponse' => now()->addHours($delaiReponse),
                'delai_annulation_heures' => $this->parametreService->delaiAnnulationHeures(),
                'id_emprunteur' => $emprunteur->id_utilisateur,
                'id_annonce' => $annonce->id_annonce,
            ]);

            $this->notificationService->notifier(
                $annonce->id_proprietaire,
                TypeNotification::ReservationDemandee,
                'Nouvelle demande de réservation',
                "{$emprunteur->prenom} souhaite réserver « {$annonce->titre} » du {$debut->format('d/m/Y')} au {$fin->format('d/m/Y')}. "
                    ."Vous avez {$delaiReponse} h pour répondre.",
                '/demandes-recues',
            );

            return $reservation;
        });
    }

    /**
     * Le proprietaire accepte une demande (RG 9). Les autres demandes en
     * attente sur des dates qui se chevauchent sont refusees
     * automatiquement : l'objet n'est plus disponible pour elles.
     *
     * @throws ValidationException
     */
    public function accepter(Reservation $reservation): Reservation
    {
        $resultat = DB::transaction(function () use ($reservation) {
            // Verrou sur le proprietaire puis sur l'annonce : deux acceptations
            // concurrentes sont traitees l'une apres l'autre (pas de double
            // reservation, et le quota de l'offre de lancement ne peut pas
            // etre depasse par des acceptations simultanees).
            $this->utilisateurRepository->verrouiller($reservation->annonce->id_proprietaire);
            $this->annonceRepository->verrouiller($reservation->id_annonce);
            $reservation = $this->reservationRepository->verrouiller($reservation);

            if (! $this->verifierEnAttente($reservation)) {
                return null;
            }

            if ($reservation->date_debut->lt(today())) {
                throw ValidationException::withMessages([
                    'reservation' => ['La date de début de cette demande est passée : elle ne peut plus être acceptée.'],
                ]);
            }

            $dateDebut = $reservation->date_debut->toDateString();
            $dateFin = $reservation->date_fin->toDateString();

            if ($this->reservationRepository->existeSurPeriode($reservation->id_annonce, $dateDebut, $dateFin, DisponibiliteService::STATUTS_BLOQUANTS)) {
                throw ValidationException::withMessages([
                    'reservation' => ['L’objet est déjà réservé sur une partie de ces dates.'],
                ]);
            }

            // Regle de gestion 11 : commission calculee et figee a l'acceptation.
            $commission = $this->commissionService->calculer($reservation->annonce->id_proprietaire, (float) $reservation->prix_total);

            $reservation = $this->reservationRepository->update($reservation, [
                'statut' => StatutReservation::Acceptee,
                'date_reponse' => now(),
                'taux_commission' => $commission['taux_commission'],
                'montant_commission' => $commission['montant_commission'],
            ]);
            $titre = $reservation->annonce->titre;

            // L'adresse exacte apparait dans la conversation (message systeme).
            $this->messagerieService->envoyerAdresseRemise($reservation);

            $this->notificationService->notifier(
                $reservation->id_emprunteur,
                TypeNotification::ReservationAcceptee,
                'Demande acceptée',
                "Votre demande pour « {$titre} » du {$reservation->date_debut->format('d/m/Y')} au {$reservation->date_fin->format('d/m/Y')} a été acceptée.",
                '/mes-reservations',
            );

            foreach ($this->reservationRepository->enAttenteChevauchant($reservation->id_annonce, $dateDebut, $dateFin, $reservation->id_reservation) as $concurrente) {
                $this->reservationRepository->update($concurrente, [
                    'statut' => StatutReservation::Refusee,
                    'date_reponse' => now(),
                ]);
                $this->notificationService->notifier(
                    $concurrente->id_emprunteur,
                    TypeNotification::ReservationRefusee,
                    'Demande refusée',
                    "« {$titre} » a été réservé par un autre membre sur ces dates. Votre demande du {$concurrente->date_debut->format('d/m/Y')} au {$concurrente->date_fin->format('d/m/Y')} est refusée.",
                    '/mes-reservations',
                );
            }

            return $reservation;
        });

        return $resultat ?? $this->signalerExpiration();
    }

    /**
     * Le proprietaire refuse une demande en attente.
     *
     * @throws ValidationException
     */
    public function refuser(Reservation $reservation): Reservation
    {
        $resultat = DB::transaction(function () use ($reservation) {
            $reservation = $this->reservationRepository->verrouiller($reservation);

            if (! $this->verifierEnAttente($reservation)) {
                return null;
            }

            $reservation = $this->reservationRepository->update($reservation, [
                'statut' => StatutReservation::Refusee,
                'date_reponse' => now(),
            ]);

            $this->notificationService->notifier(
                $reservation->id_emprunteur,
                TypeNotification::ReservationRefusee,
                'Demande refusée',
                "Votre demande pour « {$reservation->annonce->titre} » du {$reservation->date_debut->format('d/m/Y')} au {$reservation->date_fin->format('d/m/Y')} a été refusée.",
                '/mes-reservations',
            );

            return $reservation;
        });

        return $resultat ?? $this->signalerExpiration();
    }

    /**
     * Annonce archivee ou retiree : ses demandes en attente sont refusees
     * automatiquement et les emprunteurs prevenus. Les reservations
     * acceptees ou en cours continuent jusqu'a leur fin.
     *
     * @return int nombre de demandes refusees
     */
    public function refuserDemandesDeLAnnonce(Annonce $annonce): int
    {
        return $this->refuserAutomatiquement($this->reservationRepository->enAttenteSurAnnonces(idAnnonce: $annonce->id_annonce));
    }

    /**
     * Compte bloque : les demandes en attente sur ses annonces sont refusees
     * automatiquement (les reservations acceptees ou en cours sont traitees
     * a la main par l'administration).
     *
     * @return int nombre de demandes refusees
     */
    public function refuserDemandesDuProprietaire(Utilisateur $proprietaire): int
    {
        return $this->refuserAutomatiquement($this->reservationRepository->enAttenteSurAnnonces(idProprietaire: $proprietaire->id_utilisateur));
    }

    /**
     * Compte bloque : ses demandes en attente en tant qu'emprunteur sont
     * annulees automatiquement et les proprietaires prevenus (sans dire
     * pourquoi). Ses reservations acceptees ou en cours ne changent pas.
     *
     * @return int nombre de demandes annulees
     */
    public function annulerDemandesDeLEmprunteur(Utilisateur $emprunteur): int
    {
        return DB::transaction(function () use ($emprunteur) {
            $demandes = $this->reservationRepository->enAttenteDeLEmprunteur($emprunteur->id_utilisateur);

            foreach ($demandes as $demande) {
                // annulee_par reste vide : annulation par la plateforme.
                $this->reservationRepository->update($demande, [
                    'statut' => StatutReservation::Annulee,
                    'date_annulation' => now(),
                ]);
                $this->notificationService->notifier(
                    $demande->annonce->id_proprietaire,
                    TypeNotification::ReservationAnnulee,
                    'Demande annulée',
                    "La demande pour « {$demande->annonce->titre} » du {$demande->date_debut->format('d/m/Y')} au {$demande->date_fin->format('d/m/Y')} a été annulée automatiquement : vous n’avez plus à y répondre.",
                    '/demandes-recues',
                );
            }

            return $demandes->count();
        });
    }

    private function refuserAutomatiquement(Collection $demandes): int
    {
        return DB::transaction(function () use ($demandes) {
            foreach ($demandes as $demande) {
                $this->reservationRepository->update($demande, [
                    'statut' => StatutReservation::Refusee,
                    'date_reponse' => now(),
                ]);
                $this->notificationService->notifier(
                    $demande->id_emprunteur,
                    TypeNotification::ReservationRefusee,
                    'Demande refusée',
                    "« {$demande->annonce->titre} » n’est plus disponible : votre demande du {$demande->date_debut->format('d/m/Y')} au {$demande->date_fin->format('d/m/Y')} est refusée automatiquement.",
                    '/mes-reservations',
                );
            }

            return $demandes->count();
        });
    }

    /**
     * Regle de gestion 9 : une demande sans reponse apres le delai passe en
     * expiree (ce n'est pas un refus) et l'emprunteur est notifie.
     *
     * @return int nombre de demandes expirees
     */
    public function expirerDemandesSansReponse(): int
    {
        $demandes = $this->reservationRepository->enAttenteEchues(now());

        foreach ($demandes as $demande) {
            $this->reservationRepository->update($demande, ['statut' => StatutReservation::Expiree]);
            $this->notificationService->notifier(
                $demande->id_emprunteur,
                TypeNotification::ReservationExpiree,
                'Demande expirée',
                "Le propriétaire n’a pas répondu à temps à votre demande pour « {$demande->annonce->titre} ». Ce n’est pas un refus : vous pouvez refaire une demande.",
                '/mes-reservations',
            );
        }

        return $demandes->count();
    }

    /**
     * Statuts suivant le calendrier : une reservation acceptee passe en
     * cours le jour de la remise, une reservation en cours est terminee le
     * lendemain de sa date de fin.
     *
     * @return array{demarrees: int, terminees: int}
     */
    public function actualiserSelonLesDates(): array
    {
        $aujourdhui = today()->toDateString();

        return [
            'demarrees' => $this->reservationRepository->basculerStatut(StatutReservation::Acceptee, StatutReservation::EnCours, 'date_debut', '<=', $aujourdhui),
            'terminees' => $this->reservationRepository->basculerStatut(StatutReservation::EnCours, StatutReservation::Terminee, 'date_fin', '<', $aujourdhui),
        ];
    }

    /**
     * Annulation (regle de gestion 10).
     * - Emprunteur, avant acceptation : annulation gratuite.
     * - Proprietaire, avant acceptation : c'est un refus.
     * - Emprunteur, apres acceptation : remboursement automatique si
     *   l'annulation a lieu avant la veille de la remise a 00:00 (plus de
     *   24 h avant le jour de remise), sinon litige.
     * - Proprietaire, apres acceptation : litige.
     *
     * @return array{reservation: Reservation, consequence: string}
     *                                                              consequence : gratuite, refus, remboursement ou litige
     *
     * @throws ValidationException si la reservation ne peut plus etre annulee
     */
    public function annuler(Reservation $reservation, Utilisateur $auteur): array
    {
        $parEmprunteur = $auteur->id_utilisateur === $reservation->id_emprunteur;

        if (! $parEmprunteur && $reservation->statut === StatutReservation::EnAttente) {
            return ['reservation' => $this->refuser($reservation), 'consequence' => 'refus'];
        }

        return DB::transaction(function () use ($reservation, $parEmprunteur) {
            $reservation = $this->reservationRepository->verrouiller($reservation);

            if (! in_array($reservation->statut, [StatutReservation::EnAttente, StatutReservation::Acceptee], true)) {
                throw ValidationException::withMessages([
                    'reservation' => ['Cette réservation ne peut plus être annulée.'],
                ]);
            }

            $etaitAcceptee = $reservation->statut === StatutReservation::Acceptee;
            // Seuil fige dans la reservation (24 h par defaut : la veille a 00:00).
            $seuil = $reservation->limiteAnnulationRemboursee();

            $consequence = match (true) {
                ! $etaitAcceptee => 'gratuite',
                $parEmprunteur && now()->lt($seuil) => 'remboursement',
                default => 'litige',
            };

            $reservation = $this->reservationRepository->update($reservation, [
                'statut' => StatutReservation::Annulee,
                'date_annulation' => now(),
                'annulee_par' => $parEmprunteur ? Participant::Emprunteur : Participant::Proprietaire,
            ]);

            if ($consequence === 'litige') {
                $this->litigeRepository->create([
                    'motif' => $parEmprunteur
                        ? "Annulation par l’emprunteur moins de {$reservation->delai_annulation_heures} h avant la remise"
                        : 'Annulation par le propriétaire après acceptation',
                    'description' => 'Litige ouvert automatiquement à l’annulation (règle de gestion 10).',
                    'statut' => StatutLitige::Ouvert,
                    'id_reservation' => $reservation->id_reservation,
                    'id_demandeur' => $parEmprunteur ? $reservation->id_emprunteur : $reservation->annonce->id_proprietaire,
                ]);
            }

            $titre = $reservation->annonce->titre;
            $periode = "du {$reservation->date_debut->format('d/m/Y')} au {$reservation->date_fin->format('d/m/Y')}";
            $suite = $consequence === 'litige' ? ' Un litige a été ouvert : notre équipe va vous contacter.' : '';

            $litige = $consequence === 'litige';
            $this->notificationService->notifier(
                $parEmprunteur ? $reservation->annonce->id_proprietaire : $reservation->id_emprunteur,
                $litige ? TypeNotification::LitigeOuvert : TypeNotification::ReservationAnnulee,
                $litige ? 'Réservation annulée : litige ouvert' : 'Réservation annulée',
                ($parEmprunteur ? 'L’emprunteur' : 'Le propriétaire')." a annulé la réservation de « {$titre} » {$periode}.".$suite,
                $parEmprunteur ? '/demandes-recues' : '/mes-reservations',
            );

            return ['reservation' => $reservation, 'consequence' => $consequence];
        });
    }

    /** Reservations recues sur les annonces du proprietaire connecte. */
    public function demandesRecues(Utilisateur $proprietaire): Collection
    {
        $reservations = $this->reservationRepository->parProprietaire($proprietaire->id_utilisateur);

        // Demandes en attente : estimation a jour (non enregistree) de la
        // commission si la demande etait acceptee maintenant.
        foreach ($reservations->where('statut', StatutReservation::EnAttente) as $demande) {
            $estimation = $this->commissionService->calculer($proprietaire->id_utilisateur, (float) $demande->prix_total);
            $demande->taux_commission = $estimation['taux_commission'];
            $demande->montant_commission = $estimation['montant_commission'];
        }

        return $reservations;
    }

    /**
     * @return array{quota: int, utilisees: int, restantes: int}
     */
    public function offreLancement(Utilisateur $proprietaire): array
    {
        return $this->commissionService->offreLancement($proprietaire->id_utilisateur);
    }

    /**
     * Une reponse n'est possible que sur une demande en attente et dans le
     * delai (RG 9). Une demande dont le delai est depasse est passee en
     * expiree tout de suite, sans attendre la tache planifiee : la methode
     * renvoie alors faux, et l'appelant leve l'erreur une fois la
     * transaction validee (sinon le changement de statut serait annule).
     *
     * @throws ValidationException si la demande n'est plus en attente
     */
    private function verifierEnAttente(Reservation $reservation): bool
    {
        if ($reservation->statut !== StatutReservation::EnAttente) {
            throw ValidationException::withMessages([
                'reservation' => ['Cette demande n’est plus en attente de réponse.'],
            ]);
        }

        if ($reservation->date_limite_reponse->isPast()) {
            $this->reservationRepository->update($reservation, ['statut' => StatutReservation::Expiree]);

            return false;
        }

        return true;
    }

    /**
     * @throws ValidationException toujours
     */
    private function signalerExpiration(): never
    {
        throw ValidationException::withMessages([
            'reservation' => ['Le délai de réponse de 24 h est dépassé : la demande a expiré.'],
        ]);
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
