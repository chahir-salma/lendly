<?php

namespace App\Repositories;

use App\Models\Photo;
use App\Repositories\Contracts\PhotoRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class PhotoRepository implements PhotoRepositoryInterface
{
    public function create(array $donnees): Photo
    {
        return Photo::create($donnees);
    }

    public function findById(int $idPhoto): ?Photo
    {
        return Photo::find($idPhoto);
    }

    public function parAnnonce(int $idAnnonce): Collection
    {
        return Photo::where('id_annonce', $idAnnonce)->orderBy('ordre')->get();
    }

    public function update(Photo $photo, array $donnees): Photo
    {
        $photo->update($donnees);

        return $photo;
    }

    public function delete(Photo $photo): void
    {
        $photo->delete();
    }

    public function retirerPrincipalePourAnnonce(int $idAnnonce): void
    {
        Photo::where('id_annonce', $idAnnonce)->update(['est_principale' => false]);
    }
}
