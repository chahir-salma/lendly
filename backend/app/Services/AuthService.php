<?php

namespace App\Services;

use App\Enums\StatutCompte;
use App\Enums\StatutKyc;
use App\Models\Utilisateur;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use App\Repositories\Contracts\WalletRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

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

    /**
     * Verifie les identifiants et le statut du compte. Ne gere pas la
     * session : c'est au controleur d'appeler Auth::login() ensuite.
     *
     * @param  array<string, mixed>  $identifiants
     *
     * @throws ValidationException
     */
    public function verifierIdentifiants(array $identifiants): Utilisateur
    {
        $utilisateur = $this->utilisateurRepository->findByEmail($identifiants['email']);

        if (! $utilisateur || ! Hash::check($identifiants['mot_de_passe'], $utilisateur->mot_de_passe)) {
            throw ValidationException::withMessages([
                'email' => ["Les identifiants fournis sont incorrects."],
            ]);
        }

        if ($utilisateur->statut_compte === StatutCompte::Bloque) {
            throw ValidationException::withMessages([
                'email' => ["Ce compte est bloque. Contactez le support."],
            ]);
        }

        return $utilisateur;
    }
}
