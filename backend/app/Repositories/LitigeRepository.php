<?php

namespace App\Repositories;

use App\Models\Litige;
use App\Repositories\Contracts\LitigeRepositoryInterface;

class LitigeRepository implements LitigeRepositoryInterface
{
    public function create(array $donnees): Litige
    {
        return Litige::create($donnees);
    }
}
