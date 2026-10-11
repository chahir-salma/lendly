<?php

namespace App\Repositories\Contracts;

use App\Models\Categorie;
use Illuminate\Database\Eloquent\Collection;

interface CategorieRepositoryInterface
{
    public function all(): Collection;

    public function findById(int $idCategorie): ?Categorie;
}
