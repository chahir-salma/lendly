<?php

namespace App\Http\Requests\Verification;

use App\Enums\PieceKyc;
use App\Services\VerificationIdentiteService;
use Illuminate\Foundation\Http\FormRequest;

class DeposerDossierRequest extends FormRequest
{
    /** Taille maximale d'une piece, en kilo-octets (5 Mo). */
    public const TAILLE_MAX_KO = 5120;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * Seules les pieces attendues pour ce depot sont exigees (dossier
     * complet, ou pieces a renvoyer si le dossier est a completer).
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $attendues = app(VerificationIdentiteService::class)->piecesADeposer($this->user());
        $regles = [];

        foreach (PieceKyc::cases() as $piece) {
            $obligatoire = in_array($piece, $attendues, true) ? 'required' : 'prohibited';
            $formats = $piece === PieceKyc::JustificatifActivite ? 'mimes:jpg,jpeg,png,webp,pdf' : 'mimes:jpg,jpeg,png,webp';

            $regles[$piece->value] = [$obligatoire, 'file', $formats, 'max:'.self::TAILLE_MAX_KO];
        }

        return $regles;
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            '*.required' => 'Cette pièce est obligatoire.',
            '*.prohibited' => 'Cette pièce n’est pas demandée pour ce dépôt.',
            '*.mimes' => 'Format accepté : JPG, PNG ou WEBP (PDF possible pour le justificatif).',
            '*.max' => 'Le fichier ne doit pas dépasser 5 Mo.',
            '*.file' => 'Fichier invalide.',
        ];
    }
}
