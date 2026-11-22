<?php

namespace App\Repositories;

use App\Models\Utilisateur;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;

class UtilisateurRepository implements UtilisateurRepositoryInterface
{
    public function create(array $donnees): Utilisateur
    {
        // date_inscription est generee par la base (DEFAULT CURRENT_TIMESTAMP) :
        // on recharge le modele pour que l'appelant recoive sa vraie valeur.
        return Utilisateur::create($donnees)->refresh();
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

    public function verrouiller(int $idUtilisateur): void
    {
        Utilisateur::query()->whereKey($idUtilisateur)->lockForUpdate()->first();
    }
}
