<?php

namespace App\Services\Admin;

use App\Enums\ActionJournal;
use App\Enums\StatutAnnonce;
use App\Enums\TypeNotification;
use App\Models\Annonce;
use App\Services\JournalAdminService;
use App\Services\NotificationService;
use App\Services\ReservationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Moderation des annonces (regle de gestion 7) : publier ou refuser une
 * annonce en moderation, retirer une annonce deja publiee. Le
 * proprietaire est prevenu (notification et e-mail) et l'action est
 * journalisee.
 */
class ModerationAnnonceService
{
    public function __construct(
        private readonly NotificationService $notificationService,
        private readonly ReservationService $reservationService,
        private readonly JournalAdminService $journal,
    ) {}

    public function publier(Annonce $annonce): void
    {
        DB::transaction(function () use ($annonce) {
            $annonce = $this->verrouiller($annonce, StatutAnnonce::EnModeration);
            $annonce->update(['statut' => StatutAnnonce::Publiee, 'motif_refus' => null]);

            $this->journal->enregistrer(ActionJournal::AnnoncePubliee, $annonce);
            $this->notificationService->notifier(
                $annonce->id_proprietaire,
                TypeNotification::AnnoncePubliee,
                'Annonce publiée',
                "Votre annonce « {$annonce->titre} » est en ligne.",
                "/annonces/{$annonce->id_annonce}",
            );
        });
    }

    public function refuser(Annonce $annonce, string $motif): void
    {
        $motif = $this->motifObligatoire($motif);

        DB::transaction(function () use ($annonce, $motif) {
            $annonce = $this->verrouiller($annonce, StatutAnnonce::EnModeration);
            $annonce->update(['statut' => StatutAnnonce::Refusee, 'motif_refus' => $motif]);

            $this->journal->enregistrer(ActionJournal::AnnonceRefusee, $annonce, ['motif' => $motif]);
            $this->notificationService->notifier(
                $annonce->id_proprietaire,
                TypeNotification::AnnonceRefusee,
                'Annonce refusée',
                "Votre annonce « {$annonce->titre} » a été refusée. Motif : {$motif} Modifiez-la pour la soumettre à nouveau.",
                "/annonces/{$annonce->id_annonce}/modifier",
            );
        });
    }

    /**
     * Retire une annonce publiee (signalement, abus) : elle passe en refusee
     * avec le motif (le proprietaire peut la corriger et la soumettre a
     * nouveau). Ses demandes en attente sont refusees automatiquement ; les
     * reservations acceptees ou en cours continuent jusqu'a leur fin.
     *
     * @return int nombre de demandes refusees
     */
    public function retirer(Annonce $annonce, string $motif): int
    {
        $motif = $this->motifObligatoire($motif);

        return DB::transaction(function () use ($annonce, $motif) {
            $annonce = $this->verrouiller($annonce, StatutAnnonce::Publiee);
            $annonce->update(['statut' => StatutAnnonce::Refusee, 'motif_refus' => $motif]);
            $refusees = $this->reservationService->refuserDemandesDeLAnnonce($annonce);

            $this->journal->enregistrer(ActionJournal::AnnonceRetiree, $annonce, ['motif' => $motif, 'demandes_refusees' => $refusees]);
            $this->notificationService->notifier(
                $annonce->id_proprietaire,
                TypeNotification::AnnonceRetiree,
                'Annonce retirée',
                "Votre annonce « {$annonce->titre} » a été retirée du site par notre équipe. Motif : {$motif} Modifiez-la pour la soumettre à nouveau.",
                "/annonces/{$annonce->id_annonce}/modifier",
            );

            return $refusees;
        });
    }

    private function motifObligatoire(string $motif): string
    {
        $motif = trim($motif);

        if ($motif === '') {
            throw ValidationException::withMessages(['motif' => ['Le motif est obligatoire.']]);
        }

        return $motif;
    }

    private function verrouiller(Annonce $annonce, StatutAnnonce $statutAttendu): Annonce
    {
        $annonce = Annonce::query()->lockForUpdate()->findOrFail($annonce->id_annonce);

        if ($annonce->statut !== $statutAttendu) {
            throw ValidationException::withMessages(['annonce' => ['Cette annonce a changé de statut entre-temps : rechargez la page.']]);
        }

        return $annonce;
    }
}
