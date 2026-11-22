<?php

namespace App\Repositories;

use App\Models\VerificationKyc;
use App\Repositories\Contracts\VerificationKycRepositoryInterface;

class VerificationKycRepository implements VerificationKycRepositoryInterface
{
    public function dernierDe(int $idUtilisateur): ?VerificationKyc
    {
        return VerificationKyc::query()
            ->where('id_utilisateur', $idUtilisateur)
            ->orderByDesc('date_soumission')
            ->orderByDesc('id_kyc')
            ->first();
    }

    public function create(array $donnees): VerificationKyc
    {
        return VerificationKyc::create($donnees)->refresh();
    }
}
