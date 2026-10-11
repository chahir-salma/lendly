<?php

namespace App\Services;

use App\Models\Annonce;
use App\Models\Photo;
use App\Repositories\Contracts\PhotoRepositoryInterface;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class PhotoService
{
    public function __construct(private readonly PhotoRepositoryInterface $photoRepository) {}

    public function uploader(Annonce $annonce, UploadedFile $fichier): Photo
    {
        $chemin = $fichier->store('photos-annonces', 'public');
        $photosExistantes = $this->photoRepository->parAnnonce($annonce->id_annonce);

        return $this->photoRepository->create([
            'chemin' => $chemin,
            'ordre' => $photosExistantes->count(),
            // La premiere photo d'une annonce devient principale par defaut.
            'est_principale' => $photosExistantes->isEmpty(),
            'id_annonce' => $annonce->id_annonce,
        ]);
    }

    public function supprimer(Photo $photo): void
    {
        Storage::disk('public')->delete($photo->chemin);
        $this->photoRepository->delete($photo);
    }

    public function definirPrincipale(Annonce $annonce, Photo $photo): Photo
    {
        $this->photoRepository->retirerPrincipalePourAnnonce($annonce->id_annonce);

        return $this->photoRepository->update($photo, ['est_principale' => true]);
    }
}
