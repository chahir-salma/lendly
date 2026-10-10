<?php

namespace App\Repositories\Contracts;

use App\Models\Wallet;

interface WalletRepositoryInterface
{
    public function create(array $donnees): Wallet;

    public function findByUtilisateurId(int $idUtilisateur): ?Wallet;
}
