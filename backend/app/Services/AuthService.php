<?php

namespace App\Services;

use App\Enums\StatutCompte;
use App\Enums\StatutKyc;
use App\Models\Utilisateur;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use App\Repositories\Contracts\WalletRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthService
{
    public function __construct(
        private readonly UtilisateurRepositoryInterface $utilisateurRepository,
        private readonly WalletRepositoryInterface $walletRepository,
    ) {}

    /**
     * Cree l'utilisateur et son wallet dans une meme transaction (RG1 :
     * un utilisateur a toujours exactement un wallet, cree a l'inscription).
     *
     * @param  array<string, mixed>  $donnees
     */
    public function register(array $donnees): Utilisateur
    {
        return DB::transaction(function () use ($donnees) {
            $utilisateur = $this->utilisateurRepository->create([
                'nom' => $donnees['nom'],
                'prenom' => $donnees['prenom'],
                'email' => $donnees['email'],
                'telephone' => $donnees['telephone'],
                'mot_de_passe' => Hash::make($donnees['mot_de_passe']),
                'statut_compte' => StatutCompte::Actif,
                'statut_kyc' => StatutKyc::NonVerifie,
            ]);

            $this->walletRepository->create([
                'id_utilisateur' => $utilisateur->id_utilisateur,
                'solde' => 0,
            ]);

            return $utilisateur;
        });
    }
}
