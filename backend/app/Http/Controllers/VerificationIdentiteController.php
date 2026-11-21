<?php

namespace App\Http\Controllers;

use App\Enums\PieceKyc;
use App\Http\Requests\Verification\DeposerDossierRequest;
use App\Models\Utilisateur;
use App\Services\VerificationIdentiteService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Etat de la verification d'identite de l'utilisateur connecte et depot
 * du dossier. Aucun chemin ni URL de fichier n'est jamais renvoye.
 */
class VerificationIdentiteController extends Controller
{
    public function __construct(private readonly VerificationIdentiteService $verificationIdentiteService) {}

    public function show(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->etat($request->user())]);
    }

    public function store(DeposerDossierRequest $request): JsonResponse
    {
        $utilisateur = $request->user();
        $fichiers = [];

        foreach (PieceKyc::cases() as $piece) {
            if ($request->hasFile($piece->value)) {
                $fichiers[$piece->value] = $request->file($piece->value);
            }
        }

        $this->verificationIdentiteService->deposer($utilisateur, $fichiers);

        return response()->json(['data' => $this->etat($utilisateur->refresh())], 201);
    }

    /**
     * @return array<string, mixed>
     */
    private function etat(Utilisateur $utilisateur): array
    {
        $dernier = $this->verificationIdentiteService->dernierDossier($utilisateur);

        return [
            'statut_kyc' => $utilisateur->statut_kyc,
            'type_compte' => $utilisateur->type_compte,
            'pieces_a_deposer' => array_map(
                fn (PieceKyc $piece) => $piece->value,
                $this->verificationIdentiteService->piecesADeposer($utilisateur),
            ),
            'dernier_dossier' => $dernier ? [
                'statut' => $dernier->statut,
                'date_soumission' => $dernier->date_soumission,
                'date_decision' => $dernier->date_decision,
                'motif_a_completer' => $dernier->motif_a_completer,
                'pieces_a_completer' => $dernier->pieces_a_completer,
            ] : null,
        ];
    }
}
