<?php

namespace App\Repositories;

use App\Models\Utilisateur;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;

class UtilisateurRepository implements UtilisateurRepositoryInterface
{
    public function create(array $donnees): Utilisateur
    {
        return Utilisateur::create($donnees);
    }

    public function findById(int $idUtilisateur): ?Utilisateur
    {
        return Utilisateur::find($idUtilisateur);
    }

    public function findByEmail(string $email): ?Utilisateur
    {
        return Utilisateur::where('email', $email)->first();
    }

    public function update(Utilisateur $utilisateur, array $donnees): Utilisateur
    {
        $utilisateur->update($donnees);

        return $utilisateur;
    }
}
