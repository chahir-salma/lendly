<?php

namespace App\Repositories;

use App\Models\Categorie;
use App\Repositories\Contracts\CategorieRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class CategorieRepository implements CategorieRepositoryInterface
{
    public function all(): Collection
    {
        return Categorie::orderBy('nom')->get();
    }

    public function findById(int $idCategorie): ?Categorie
    {
        return Categorie::find($idCategorie);
    }
}
