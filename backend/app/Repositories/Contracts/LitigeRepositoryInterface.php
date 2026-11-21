<?php

namespace App\Repositories\Contracts;

use App\Models\Litige;

interface LitigeRepositoryInterface
{
    public function create(array $donnees): Litige;
}
