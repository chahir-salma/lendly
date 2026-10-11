<?php

namespace App\Repositories;

use App\Enums\StatutAnnonce;
use App\Models\Annonce;
use App\Repositories\Contracts\AnnonceRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class AnnonceRepository implements AnnonceRepositoryInterface
{
    public function create(array $donnees): Annonce
    {
        return Annonce::create($donnees)->refresh();
    }

    public function findById(int $idAnnonce): ?Annonce
    {
        return Annonce::find($idAnnonce);
    }

    public function update(Annonce $annonce, array $donnees): Annonce
    {
        $annonce->update($donnees);

        return $annonce;
    }

    public function delete(Annonce $annonce): void
    {
        $annonce->delete();
    }

    /**
     * @param  array<string, mixed>  $filtres
     */
    public function rechercherPubliees(array $filtres): LengthAwarePaginator
    {
        $query = Annonce::query()
            ->with(['categorie', 'photos'])
            ->where('statut', StatutAnnonce::Publiee->value);

        if (! empty($filtres['id_categorie'])) {
            $query->where('id_categorie', $filtres['id_categorie']);
        }

        if (! empty($filtres['type_offre'])) {
            $query->where('type_offre', $filtres['type_offre']);
        }

        if (! empty($filtres['ville'])) {
            $query->where('ville', 'like', '%'.$filtres['ville'].'%');
        }

        if (isset($filtres['latitude'], $filtres['longitude'])) {
            $latitude = (float) $filtres['latitude'];
            $longitude = (float) $filtres['longitude'];
            $rayonKm = (float) ($filtres['rayon_km'] ?? 20);

            $expressionDistance = '(6371 * acos(cos(radians(?)) * cos(radians(latitude)) '
                .'* cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude))))';

            $query->selectRaw('annonce.*, '.$expressionDistance.' as distance_km', [$latitude, $longitude, $latitude])
                ->whereNotNull('latitude')
                ->whereNotNull('longitude')
                ->having('distance_km', '<=', $rayonKm)
                ->orderBy('distance_km');
        } else {
            $query->orderByDesc('date_creation');
        }

        return $query->paginate($filtres['par_page'] ?? 12);
    }

    public function parProprietaire(int $idProprietaire): Collection
    {
        return Annonce::where('id_proprietaire', $idProprietaire)->orderByDesc('date_creation')->get();
    }
}
