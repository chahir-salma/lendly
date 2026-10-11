<?php

namespace App\Repositories\Contracts;

use App\Models\Photo;
use Illuminate\Database\Eloquent\Collection;

interface PhotoRepositoryInterface
{
    public function create(array $donnees): Photo;

    public function findById(int $idPhoto): ?Photo;

    public function parAnnonce(int $idAnnonce): Collection;

    public function update(Photo $photo, array $donnees): Photo;

    public function delete(Photo $photo): void;

    public function retirerPrincipalePourAnnonce(int $idAnnonce): void;
}
