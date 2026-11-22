<?php

namespace App\Repositories\Contracts;

use App\Models\Utilisateur;

interface UtilisateurRepositoryInterface
{
    public function create(array $donnees): Utilisateur;

    public function findById(int $idUtilisateur): ?Utilisateur;

    public function findByEmail(string $email): ?Utilisateur;

    public function update(Utilisateur $utilisateur, array $donnees): Utilisateur;

    /** Verrouille la ligne de l'utilisateur jusqu'a la fin de la transaction. */
    public function verrouiller(int $idUtilisateur): void;
}
