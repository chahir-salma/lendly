<?php

namespace App\Services;

use App\Models\Annonce;
use App\Models\Photo;
use App\Repositories\Contracts\PhotoRepositoryInterface;
use App\Support\Stockage;
use Illuminate\Http\UploadedFile;

class PhotoService
{
    public function __construct(
        private readonly PhotoRepositoryInterface $photoRepository,
        private readonly VariantesImageService $variantesImageService,
    ) {}

    public function uploader(Annonce $annonce, UploadedFile $fichier): Photo
    {
        $chemin = $fichier->store('photos-annonces', Stockage::nomDisquePhotos());
        $photosExistantes = $this->photoRepository->parAnnonce($annonce->id_annonce);

        return $this->photoRepository->create([
            'chemin' => $chemin,
            ...$this->variantesImageService->generer($chemin),
            'ordre' => $photosExistantes->count(),
            // La premiere photo d'une annonce devient principale par defaut.
            'est_principale' => $photosExistantes->isEmpty(),
            'id_annonce' => $annonce->id_annonce,
        ]);
    }

    public function supprimer(Photo $photo): void
    {
        Stockage::photos()->delete(array_filter([$photo->chemin, $photo->chemin_miniature, $photo->chemin_moyenne]));
        $this->photoRepository->delete($photo);
    }

    public function definirPrincipale(Annonce $annonce, Photo $photo): Photo
    {
        $this->photoRepository->retirerPrincipalePourAnnonce($annonce->id_annonce);

        return $this->photoRepository->update($photo, ['est_principale' => true]);
    }
}
