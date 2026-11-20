<?php

namespace App\Repositories\Contracts;

use Illuminate\Database\Eloquent\Collection;

interface SecteurActiviteRepositoryInterface
{
    public function all(): Collection;
}
