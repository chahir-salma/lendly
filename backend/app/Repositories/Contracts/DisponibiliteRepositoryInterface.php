<?php

namespace App\Repositories\Contracts;

use App\Models\Disponibilite;
use Illuminate\Database\Eloquent\Collection;

interface DisponibiliteRepositoryInterface
{
    /** Plages d'une annonce qui ne sont pas encore terminees, par date. */
    public function avenirParAnnonce(int $idAnnonce): Collection;

    public function create(array $donnees): Disponibilite;

    public function delete(Disponibilite $disponibilite): void;

    /** Vrai si une seule plage de l'annonce contient toute la periode donnee. */
    public function contient(int $idAnnonce, string $dateDebut, string $dateFin): bool;

    /** Vrai si une plage de l'annonce chevauche la periode donnee. */
    public function chevauche(int $idAnnonce, string $dateDebut, string $dateFin): bool;
}
