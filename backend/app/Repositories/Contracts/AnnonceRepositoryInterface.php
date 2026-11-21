<?php

namespace App\Repositories\Contracts;

use App\Models\Annonce;
use Illuminate\Contracts\Pagination\Paginator;
use Illuminate\Database\Eloquent\Collection;

interface AnnonceRepositoryInterface
{
    public function create(array $donnees): Annonce;

    public function findById(int $idAnnonce): ?Annonce;

    /** Verrouille la ligne de l'annonce jusqu'a la fin de la transaction. */
    public function verrouiller(int $idAnnonce): void;

    public function update(Annonce $annonce, array $donnees): Annonce;

    public function delete(Annonce $annonce): void;

    /**
     * @param  array<string, mixed>  $filtres
     */
    public function rechercherPubliees(array $filtres): Paginator;

    public function parProprietaire(int $idProprietaire): Collection;
}
