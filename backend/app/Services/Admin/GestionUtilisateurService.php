<?php

namespace App\Services\Admin;

use App\Enums\ActionJournal;
use App\Enums\StatutCompte;
use App\Mail\MessageCompteMail;
use App\Models\Utilisateur;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use App\Services\JournalAdminService;
use App\Services\ReservationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

/**
 * Blocage et deblocage d'un compte par l'administration.
 *
 * Pendant le blocage : connexion refusee et sessions fermees, annonces
 * masquees (sans changer leur statut), demandes en attente sur ses
 * annonces refusees et demandes qu'il a envoyees annulees
 * automatiquement. Les reservations acceptees ou en cours ne changent
 * pas : l'administration les traite a la main.
 */
class GestionUtilisateurService
{
    public function __construct(
        private readonly UtilisateurRepositoryInterface $utilisateurRepository,
        private readonly ReservationService $reservationService,
        private readonly JournalAdminService $journal,
    ) {}

    /**
     * @return int nombre de demandes en attente refusees
     */
    public function bloquer(Utilisateur $utilisateur, string $motif): int
    {
        $motif = trim($motif);
        if ($motif === '') {
            throw ValidationException::withMessages(['motif' => ['Le motif est obligatoire.']]);
        }

        return DB::transaction(function () use ($utilisateur, $motif) {
            $this->utilisateurRepository->update($utilisateur, ['statut_compte' => StatutCompte::Bloque]);
            $refusees = $this->reservationService->refuserDemandesDuProprietaire($utilisateur);
            $annulees = $this->reservationService->annulerDemandesDeLEmprunteur($utilisateur);

            // Sessions du site fermees : la prochaine requete sera refusee.
            DB::table('sessions')->where('user_id', $utilisateur->id_utilisateur)->delete();

            $this->journal->enregistrer(ActionJournal::UtilisateurBloque, $utilisateur, [
                'motif' => $motif,
                'demandes_refusees' => $refusees,
                'demandes_envoyees_annulees' => $annulees,
            ]);

            Mail::to($utilisateur->email)->queue(new MessageCompteMail(
                $utilisateur->prenom,
                'Votre compte a été bloqué',
                "Votre compte Lendly a été bloqué par notre équipe. Motif : {$motif} Vos annonces ne sont plus visibles. Pour toute question, contactez-nous.",
            ));

            return $refusees;
        });
    }

    public function debloquer(Utilisateur $utilisateur): void
    {
        DB::transaction(function () use ($utilisateur) {
            $this->utilisateurRepository->update($utilisateur, ['statut_compte' => StatutCompte::Actif]);
            $this->journal->enregistrer(ActionJournal::UtilisateurDebloque, $utilisateur);
        });
    }
}
