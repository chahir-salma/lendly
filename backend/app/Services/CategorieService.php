<?php

namespace App\Services;

use App\Repositories\Contracts\CategorieRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class CategorieService
{
    public function __construct(private readonly CategorieRepositoryInterface $categorieRepository) {}

    public function lister(): Collection
    {
        return $this->categorieRepository->all();
    }
}
