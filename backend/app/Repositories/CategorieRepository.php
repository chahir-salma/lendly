<?php

namespace App\Repositories;

use App\Models\Categorie;
use App\Repositories\Contracts\CategorieRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class CategorieRepository implements CategorieRepositoryInterface
{
    public function all(): Collection
    {
        // Ordre alphabetique, avec la categorie fourre-tout "autre" en dernier.
        return Categorie::query()
            ->orderByRaw("CASE WHEN slug = 'autre' THEN 1 ELSE 0 END")
            ->orderBy('nom')
            ->get();
    }

    public function findById(int $idCategorie): ?Categorie
    {
        return Categorie::find($idCategorie);
    }
}
