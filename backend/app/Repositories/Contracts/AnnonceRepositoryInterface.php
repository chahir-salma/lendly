<?php

namespace App\Repositories\Contracts;

use App\Models\Annonce;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

interface AnnonceRepositoryInterface
{
    public function create(array $donnees): Annonce;

    public function findById(int $idAnnonce): ?Annonce;

    public function update(Annonce $annonce, array $donnees): Annonce;

    public function delete(Annonce $annonce): void;

    /**
     * @param  array<string, mixed>  $filtres
     */
    public function rechercherPubliees(array $filtres): LengthAwarePaginator;

    public function parProprietaire(int $idProprietaire): Collection;
}
