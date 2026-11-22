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

    /** Vrai si l'annonce a deja des reservations ou des conversations. */
    public function aDesEchanges(Annonce $annonce): bool;

    /**
     * @param  array<string, mixed>  $filtres
     */
    public function rechercherPubliees(array $filtres): Paginator;

    /** Autres annonces publiees du meme proprietaire. */
    public function publieesDuProprietaire(int $idProprietaire, int $idExclue, int $limite): Collection;

    /** Annonces publiees de la categorie, hors proprietaire donne. */
    public function publieesDeLaCategorie(int $idCategorie, int $idProprietaireExclu, int $limite): Collection;

    public function parProprietaire(int $idProprietaire): Collection;
}
