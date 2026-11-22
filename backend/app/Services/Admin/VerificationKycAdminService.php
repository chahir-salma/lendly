<?php

namespace App\Services\Admin;

use App\Enums\ActionJournal;
use App\Enums\PieceKyc;
use App\Enums\StatutKyc;
use App\Enums\TypeNotification;
use App\Models\VerificationKyc;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use App\Services\JournalAdminService;
use App\Services\NotificationService;
use App\Support\StockageKyc;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

/**
 * Traitement des dossiers de verification d'identite par l'administration
 * (regle de gestion 14) : consultation des pieces (URL temporaire signee,
 * journalisee), validation ou demande de complements.
 */
class VerificationKycAdminService
{
    /** Duree de validite d'une URL de consultation, en minutes. */
    public const DUREE_URL_MINUTES = 5;

    public function __construct(
        private readonly UtilisateurRepositoryInterface $utilisateurRepository,
        private readonly NotificationService $notificationService,
        private readonly JournalAdminService $journal,
    ) {}

    /** @return PieceKyc[] pieces presentes dans le dossier */
    public function piecesDeposees(VerificationKyc $dossier): array
    {
        return array_values(array_filter(PieceKyc::cases(), fn (PieceKyc $piece) => filled($dossier->{$piece->colonne()})));
    }

    /** URL temporaire signee vers la piece (jamais d'URL publique). */
    public function urlPiece(VerificationKyc $dossier, PieceKyc $piece): string
    {
        return URL::temporarySignedRoute('admin.kyc.piece', now()->addMinutes(self::DUREE_URL_MINUTES), [
            'dossier' => $dossier->id_kyc,
            'piece' => $piece->value,
        ]);
    }

    /**
     * Sert la piece a l'administrateur et inscrit la consultation au journal.
     * Disque local : fichier envoye par l'application ; bucket R2 prive :
     * redirection vers une URL temporaire du bucket.
     */
    public function servirPiece(VerificationKyc $dossier, PieceKyc $piece): Response
    {
        $chemin = $dossier->{$piece->colonne()};
        $disque = StockageKyc::disque();

        abort_if(blank($chemin) || ! $disque->exists($chemin), 404);

        $this->journal->enregistrer(ActionJournal::KycPieceConsultee, $dossier, [
            'utilisateur' => $dossier->id_utilisateur,
            'piece' => $piece->value,
        ]);

        $entetes = [
            'Cache-Control' => 'no-store, private',
            'X-Content-Type-Options' => 'nosniff',
            'Content-Disposition' => 'inline',
        ];

        if (StockageKyc::nomDisque() === 'kyc') {
            return $disque->response($chemin, null, $entetes);
        }

        return redirect()->away($disque->temporaryUrl($chemin, now()->addMinutes(self::DUREE_URL_MINUTES)));
    }

    public function valider(VerificationKyc $dossier): void
    {
        DB::transaction(function () use ($dossier) {
            $dossier = $this->verrouillerEnAttente($dossier);

            $dossier->update([
                'statut' => StatutKyc::Verifie,
                'date_decision' => now(),
                'id_admin' => auth('admin')->id(),
            ]);
            $this->utilisateurRepository->update($dossier->utilisateur, ['statut_kyc' => StatutKyc::Verifie]);

            $this->journal->enregistrer(ActionJournal::KycValide, $dossier, ['utilisateur' => $dossier->id_utilisateur]);
            $this->notificationService->notifier(
                $dossier->id_utilisateur,
                TypeNotification::IdentiteValidee,
                'Identité vérifiée',
                'Votre identité a été vérifiée : vous pouvez maintenant prêter et emprunter sur Lendly.',
                '/annonces',
            );
        });
    }

    /**
     * @param  string[]  $pieces  valeurs de PieceKyc a renvoyer
     */
    public function demanderComplements(VerificationKyc $dossier, string $motif, array $pieces): void
    {
        $motif = trim($motif);
        $pieces = array_map(fn (string $piece) => PieceKyc::from($piece), array_values(array_unique($pieces)));

        if ($motif === '' || $pieces === []) {
            throw ValidationException::withMessages(['motif' => ['Indiquez le motif et au moins une pièce à renvoyer.']]);
        }

        DB::transaction(function () use ($dossier, $motif, $pieces) {
            $dossier = $this->verrouillerEnAttente($dossier);

            $dossier->update([
                'statut' => StatutKyc::ACompleter,
                'motif_a_completer' => $motif,
                'pieces_a_completer' => array_map(fn (PieceKyc $piece) => $piece->value, $pieces),
                'date_decision' => now(),
                'id_admin' => auth('admin')->id(),
            ]);
            $this->utilisateurRepository->update($dossier->utilisateur, ['statut_kyc' => StatutKyc::ACompleter]);

            $liste = implode(', ', array_map(fn (PieceKyc $piece) => $piece->libelle(), $pieces));
            $this->journal->enregistrer(ActionJournal::KycACompleter, $dossier, [
                'utilisateur' => $dossier->id_utilisateur,
                'motif' => $motif,
                'pieces' => array_map(fn (PieceKyc $piece) => $piece->value, $pieces),
            ]);
            $this->notificationService->notifier(
                $dossier->id_utilisateur,
                TypeNotification::DossierACompleter,
                'Dossier de vérification à compléter',
                "Votre dossier de vérification est à compléter. Motif : {$motif} Pièces à renvoyer : {$liste}.",
                '/verification',
            );
        });
    }

    /** Seul un dossier en attente se traite (pas de double decision). */
    private function verrouillerEnAttente(VerificationKyc $dossier): VerificationKyc
    {
        $dossier = VerificationKyc::query()->with('utilisateur')->lockForUpdate()->findOrFail($dossier->id_kyc);

        if ($dossier->statut !== StatutKyc::EnAttente) {
            throw ValidationException::withMessages(['dossier' => ['Ce dossier a déjà été traité.']]);
        }

        return $dossier;
    }
}
