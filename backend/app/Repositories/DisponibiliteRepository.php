<?php

namespace App\Repositories;

use App\Models\Disponibilite;
use App\Repositories\Contracts\DisponibiliteRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class DisponibiliteRepository implements DisponibiliteRepositoryInterface
{
    public function avenirParAnnonce(int $idAnnonce): Collection
    {
        return Disponibilite::query()
            ->where('id_annonce', $idAnnonce)
            ->whereDate('date_fin', '>=', today())
            ->orderBy('date_debut')
            ->get();
    }

    public function create(array $donnees): Disponibilite
    {
        return Disponibilite::create($donnees);
    }

    public function delete(Disponibilite $disponibilite): void
    {
        $disponibilite->delete();
    }

    public function contient(int $idAnnonce, string $dateDebut, string $dateFin): bool
    {
        return Disponibilite::query()
            ->where('id_annonce', $idAnnonce)
            ->whereDate('date_debut', '<=', $dateDebut)
            ->whereDate('date_fin', '>=', $dateFin)
            ->exists();
    }

    public function chevauche(int $idAnnonce, string $dateDebut, string $dateFin): bool
    {
        // Deux periodes [a, b] et [c, d] se chevauchent si a <= d et c <= b.
        return Disponibilite::query()
            ->where('id_annonce', $idAnnonce)
            ->whereDate('date_debut', '<=', $dateFin)
            ->whereDate('date_fin', '>=', $dateDebut)
            ->exists();
    }
}
