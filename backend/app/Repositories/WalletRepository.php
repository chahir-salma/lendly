<?php

namespace App\Repositories;

use App\Models\Wallet;
use App\Repositories\Contracts\WalletRepositoryInterface;

class WalletRepository implements WalletRepositoryInterface
{
    public function create(array $donnees): Wallet
    {
        return Wallet::create($donnees);
    }

    public function findByUtilisateurId(int $idUtilisateur): ?Wallet
    {
        return Wallet::where('id_utilisateur', $idUtilisateur)->first();
    }
}
