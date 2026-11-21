<?php

namespace App\Services;

use App\Enums\PieceKyc;
use App\Enums\StatutKyc;
use App\Models\Utilisateur;
use App\Models\VerificationKyc;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use App\Repositories\Contracts\VerificationKycRepositoryInterface;
use App\Support\StockageKyc;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Depot du dossier de verification d'identite (regle de gestion 14).
 * La decision (verifie / a completer) est prise par un administrateur a
 * l'etape 7 ; en attendant : commande utilisateur:verifier.
 */
class VerificationIdentiteService
{
    public function __construct(
        private readonly VerificationKycRepositoryInterface $verificationKycRepository,
        private readonly UtilisateurRepositoryInterface $utilisateurRepository,
    ) {}

    public function dernierDossier(Utilisateur $utilisateur): ?VerificationKyc
    {
        return $this->verificationKycRepository->dernierDe($utilisateur->id_utilisateur);
    }

    /**
     * Pieces a fournir pour le prochain depot : toutes celles exigees par le
     * type de compte, ou seulement celles a renvoyer si le dossier est a
     * completer et que l'administrateur les a listees.
     *
     * @return PieceKyc[]
     */
    public function piecesADeposer(Utilisateur $utilisateur): array
    {
        $exigees = PieceKyc::exigees($utilisateur->type_compte);
        $dernier = $this->dernierDossier($utilisateur);

        if ($utilisateur->statut_kyc !== StatutKyc::ACompleter || ! $dernier || empty($dernier->pieces_a_completer)) {
            return $exigees;
        }

        $aRenvoyer = array_map(fn (string $piece) => PieceKyc::from($piece), $dernier->pieces_a_completer);

        // Une piece exigee absente du dernier dossier (ex. passage en compte
        // professionnel) doit aussi etre fournie.
        foreach ($exigees as $piece) {
            if (! in_array($piece, $aRenvoyer, true) && empty($dernier->{$piece->colonne()})) {
                $aRenvoyer[] = $piece;
            }
        }

        return array_values(array_filter($exigees, fn (PieceKyc $piece) => in_array($piece, $aRenvoyer, true)));
    }

    /**
     * Enregistre un nouveau dossier (statut en_attente) et passe
     * l'utilisateur en attente de verification.
     *
     * @param  array<string, UploadedFile>  $fichiers  cles = valeurs de PieceKyc
     *
     * @throws ValidationException si un depot n'est pas possible dans le statut actuel
     */
    public function deposer(Utilisateur $utilisateur, array $fichiers): VerificationKyc
    {
        if (! in_array($utilisateur->statut_kyc, [StatutKyc::NonVerifie, StatutKyc::ACompleter], true)) {
            throw ValidationException::withMessages([
                'dossier' => [$utilisateur->statut_kyc === StatutKyc::Verifie
                    ? 'Votre identité est déjà vérifiée.'
                    : 'Votre dossier est déjà en cours de vérification.'],
            ]);
        }

        $dernier = $this->dernierDossier($utilisateur);
        $chemins = [];

        foreach (PieceKyc::exigees($utilisateur->type_compte) as $piece) {
            if (isset($fichiers[$piece->value])) {
                // Nom aleatoire, dossier par utilisateur, disque prive.
                $chemins[$piece->colonne()] = $fichiers[$piece->value]
                    ->store('kyc/'.$utilisateur->id_utilisateur, StockageKyc::nomDisque());
            } else {
                // Piece non redemandee : reprise du dossier precedent.
                $chemins[$piece->colonne()] = $dernier?->{$piece->colonne()};
            }
        }

        return DB::transaction(function () use ($utilisateur, $chemins) {
            $dossier = $this->verificationKycRepository->create([
                ...$chemins,
                'statut' => StatutKyc::EnAttente,
                'id_utilisateur' => $utilisateur->id_utilisateur,
            ]);

            $this->utilisateurRepository->update($utilisateur, ['statut_kyc' => StatutKyc::EnAttente]);

            return $dossier;
        });
    }
}
