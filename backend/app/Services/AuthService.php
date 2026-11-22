<?php

namespace App\Services;

use App\Enums\StatutCompte;
use App\Enums\StatutKyc;
use App\Models\Utilisateur;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use App\Repositories\Contracts\WalletRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function __construct(
        private readonly UtilisateurRepositoryInterface $utilisateurRepository,
        private readonly WalletRepositoryInterface $walletRepository,
        private readonly TypeCompteService $typeCompteService,
    ) {}

    /**
     * Cree l'utilisateur et son wallet dans une meme transaction (RG1 :
     * un utilisateur a toujours exactement un wallet, cree a l'inscription).
     *
     * @param  array<string, mixed>  $donnees
     */
    public function register(array $donnees): Utilisateur
    {
        $donnees = $this->typeCompteService->normaliser($donnees);

        return DB::transaction(function () use ($donnees) {
            $utilisateur = $this->utilisateurRepository->create([
                'type_compte' => $donnees['type_compte'],
                'id_secteur' => $donnees['id_secteur'],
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
                'email' => ['Les identifiants fournis sont incorrects.'],
            ]);
        }

        if ($utilisateur->statut_compte === StatutCompte::Bloque) {
            throw ValidationException::withMessages([
                'email' => ['Ce compte est bloqué. Contactez-nous pour en savoir plus.'],
            ]);
        }

        return $utilisateur;
    }

    /**
     * @return string Le statut retourne par le broker Laravel (ex. "passwords.sent").
     */
    public function envoyerLienReinitialisation(string $email): string
    {
        return Password::sendResetLink(['email' => $email]);
    }

    /**
     * @param  array<string, mixed>  $donnees  email, token, mot_de_passe
     *
     * @throws ValidationException si le token est invalide ou expire
     */
    public function reinitialiserMotDePasse(array $donnees): void
    {
        $statut = Password::reset(
            [
                'email' => $donnees['email'],
                'token' => $donnees['token'],
                'password' => $donnees['mot_de_passe'],
            ],
            function (Utilisateur $utilisateur, string $motDePasse) {
                $this->utilisateurRepository->update($utilisateur, [
                    'mot_de_passe' => Hash::make($motDePasse),
                ]);
            }
        );

        if ($statut !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => [__($statut)],
            ]);
        }
    }
}
