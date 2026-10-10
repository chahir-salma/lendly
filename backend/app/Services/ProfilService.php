<?php

namespace App\Services;

use App\Models\Utilisateur;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class ProfilService
{
    public function __construct(private readonly UtilisateurRepositoryInterface $utilisateurRepository) {}

    public function getProfile(Utilisateur $utilisateur): Utilisateur
    {
        return $utilisateur;
    }

    /**
     * @param  array<string, mixed>  $donnees
     */
    public function updateProfile(Utilisateur $utilisateur, array $donnees): Utilisateur
    {
        return $this->utilisateurRepository->update($utilisateur, $donnees);
    }

    /**
     * @param  array<string, mixed>  $donnees  mot_de_passe_actuel, mot_de_passe
     *
     * @throws ValidationException si l'ancien mot de passe est incorrect
     */
    public function changePassword(Utilisateur $utilisateur, array $donnees): void
    {
        if (! Hash::check($donnees['mot_de_passe_actuel'], $utilisateur->mot_de_passe)) {
            throw ValidationException::withMessages([
                'mot_de_passe_actuel' => ["Le mot de passe actuel est incorrect."],
            ]);
        }

        $this->utilisateurRepository->update($utilisateur, [
            'mot_de_passe' => Hash::make($donnees['mot_de_passe']),
        ]);
    }
}
