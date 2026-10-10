<?php

namespace App\Services;

use App\Models\Utilisateur;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;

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
}
