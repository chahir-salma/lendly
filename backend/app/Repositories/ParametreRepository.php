<?php

namespace App\Repositories;

use App\Models\Parametre;
use App\Repositories\Contracts\ParametreRepositoryInterface;

class ParametreRepository implements ParametreRepositoryInterface
{
    public function valeur(string $cle): ?string
    {
        return Parametre::where('cle', $cle)->value('valeur');
    }
}
