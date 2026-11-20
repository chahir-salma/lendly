<?php

namespace App\Services;

use App\Repositories\Contracts\SecteurActiviteRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class SecteurActiviteService
{
    public function __construct(private readonly SecteurActiviteRepositoryInterface $secteurActiviteRepository) {}

    public function lister(): Collection
    {
        return $this->secteurActiviteRepository->all();
    }
}
