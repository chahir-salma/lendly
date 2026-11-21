<?php

namespace App\Repositories\Contracts;

use App\Models\VerificationKyc;

interface VerificationKycRepositoryInterface
{
    /** Dernier dossier depose par l'utilisateur. */
    public function dernierDe(int $idUtilisateur): ?VerificationKyc;

    public function create(array $donnees): VerificationKyc;
}
