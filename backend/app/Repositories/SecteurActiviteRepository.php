<?php

namespace App\Repositories;

use App\Models\SecteurActivite;
use App\Repositories\Contracts\SecteurActiviteRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class SecteurActiviteRepository implements SecteurActiviteRepositoryInterface
{
    public function all(): Collection
    {
        // Ordre alphabetique, avec le secteur fourre-tout "autre" en dernier.
        return SecteurActivite::query()
            ->orderByRaw("CASE WHEN slug = 'autre' THEN 1 ELSE 0 END")
            ->orderBy('nom')
            ->get();
    }
}
