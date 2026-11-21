<?php

namespace App\Enums;

/** Pieces d'un dossier de verification d'identite. */
enum PieceKyc: string
{
    case CinRecto = 'cin_recto';
    case CinVerso = 'cin_verso';
    case Selfie = 'selfie';
    case JustificatifActivite = 'justificatif_activite';

    /** Colonne de verification_kyc qui stocke le chemin du fichier. */
    public function colonne(): string
    {
        return 'chemin_'.$this->value;
    }

    /**
     * Pieces exigees selon le type de compte.
     *
     * @return self[]
     */
    public static function exigees(TypeCompte $typeCompte): array
    {
        $pieces = [self::CinRecto, self::CinVerso, self::Selfie];

        if ($typeCompte === TypeCompte::Professionnel) {
            $pieces[] = self::JustificatifActivite;
        }

        return $pieces;
    }
}
