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
        private readonly AnnonceService $annonceService,
    ) {}

    public function uploader(Annonce $annonce, UploadedFile $fichier): Photo
    {
        $chemin = $fichier->store('photos-annonces', Stockage::nomDisquePhotos());
        $photosExistantes = $this->photoRepository->parAnnonce($annonce->id_annonce);

        $photo = $this->photoRepository->create([
            'chemin' => $chemin,
            ...$this->variantesImageService->generer($chemin),
            'ordre' => $photosExistantes->count(),
            // La premiere photo d'une annonce devient principale par defaut.
            'est_principale' => $photosExistantes->isEmpty(),
            'id_annonce' => $annonce->id_annonce,
        ]);

        $this->annonceService->signalerModification($annonce);

        return $photo;
    }

    public function supprimer(Photo $photo): void
    {
        $annonce = $photo->annonce;

        Stockage::photos()->delete(array_filter([$photo->chemin, $photo->chemin_miniature, $photo->chemin_moyenne]));
        $this->photoRepository->delete($photo);

        $this->annonceService->signalerModification($annonce);
    }

    public function definirPrincipale(Annonce $annonce, Photo $photo): Photo
    {
        $this->photoRepository->retirerPrincipalePourAnnonce($annonce->id_annonce);
        $photo = $this->photoRepository->update($photo, ['est_principale' => true]);

        $this->annonceService->signalerModification($annonce);

        return $photo;
    }
}
