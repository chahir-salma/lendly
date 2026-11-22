<?php

namespace App\Repositories;

use App\Enums\StatutAnnonce;
use App\Models\Annonce;
use App\Repositories\Contracts\AnnonceRepositoryInterface;
use Illuminate\Contracts\Pagination\Paginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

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

    public function verrouiller(int $idAnnonce): void
    {
        Annonce::query()->whereKey($idAnnonce)->lockForUpdate()->first();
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

    public function aDesEchanges(Annonce $annonce): bool
    {
        return $annonce->reservations()->exists() || $annonce->conversations()->exists();
    }

    /**
     * @param  array<string, mixed>  $filtres
     */
    public function rechercherPubliees(array $filtres): Paginator
    {
        $base = Annonce::query()->where('statut', StatutAnnonce::Publiee->value);

        if (! empty($filtres['id_categorie'])) {
            $base->where('id_categorie', $filtres['id_categorie']);
        }

        // Secteur d'activite du proprietaire (comptes professionnels).
        if (! empty($filtres['id_secteur'])) {
            $base->whereHas('proprietaire', fn ($proprietaire) => $proprietaire->where('id_secteur', $filtres['id_secteur']));
        }

        if (! empty($filtres['ville'])) {
            $base->where('ville', 'like', '%'.$filtres['ville'].'%');
        }

        $parPage = $filtres['par_page'] ?? 12;

        if (isset($filtres['latitude'], $filtres['longitude'])) {
            $latitude = (float) $filtres['latitude'];
            $longitude = (float) $filtres['longitude'];
            $rayonKm = (float) ($filtres['rayon_km'] ?? 20);

            $expressionDistance = '(6371 * acos(cos(radians(?)) * cos(radians(latitude)) '
                .'* cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude))))';

            $base->selectRaw('annonce.*, '.$expressionDistance.' as distance_km', [$latitude, $longitude, $latitude])
                ->whereNotNull('latitude')
                ->whereNotNull('longitude');

            // Sous-requete : la formule de Haversine n'est ainsi evaluee
            // qu'une seule fois par ligne. La repeter dans une seconde
            // clause (HAVING sur l'alias, ou WHERE avec la meme expression)
            // casse sous SQLite (tests) : HAVING hors agregat est refuse, et
            // dupliquer l'expression en WHERE donnait des resultats faux.
            // Filtrer sur la colonne materialisee distance_km reste standard
            // et fonctionne a l'identique sur MySQL (prod) et SQLite.
            // "+0" des deux cotes force une comparaison numerique : sans ca,
            // SQLite (tests) traite la colonne calculee et/ou le parametre
            // flottant lie par PDO comme du texte (affinite de type faible),
            // et "220.7..." <= "50" devient vrai lexicographiquement.
            $query = Annonce::query()
                ->fromSub($base, 'annonce')
                ->whereRaw('(distance_km + 0) <= (? + 0)', [$rayonKm])
                ->with(['categorie', 'photos', 'proprietaire']);
            // Autour de moi : les plus proches d'abord, sauf tri explicite.
            $this->trier($query, $filtres['tri'] ?? 'distance');
        } else {
            $query = $base->with(['categorie', 'photos', 'proprietaire']);
            $this->trier($query, $filtres['tri'] ?? 'recentes');
        }

        return $query->paginate($parPage);
    }

    public function publieesDuProprietaire(int $idProprietaire, int $idExclue, int $limite): Collection
    {
        return Annonce::query()
            ->where('statut', StatutAnnonce::Publiee->value)
            ->where('id_proprietaire', $idProprietaire)
            ->where('id_annonce', '!=', $idExclue)
            ->with(['categorie', 'photos', 'proprietaire'])
            ->orderByDesc('date_creation')
            ->limit($limite)
            ->get();
    }

    public function publieesDeLaCategorie(int $idCategorie, int $idProprietaireExclu, int $limite): Collection
    {
        return Annonce::query()
            ->where('statut', StatutAnnonce::Publiee->value)
            ->where('id_categorie', $idCategorie)
            ->where('id_proprietaire', '!=', $idProprietaireExclu)
            ->with(['categorie', 'photos', 'proprietaire'])
            ->orderByDesc('date_creation')
            ->limit($limite)
            ->get();
    }

    private function trier(Builder $query, string $tri): void
    {
        match ($tri) {
            'prix_croissant' => $query->orderBy('prix_par_jour')->orderByDesc('date_creation'),
            'prix_decroissant' => $query->orderByDesc('prix_par_jour')->orderByDesc('date_creation'),
            'distance' => $query->orderBy('distance_km'),
            default => $query->orderByDesc('date_creation')->orderByDesc('id_annonce'),
        };
    }

    public function parProprietaire(int $idProprietaire): Collection
    {
        return Annonce::where('id_proprietaire', $idProprietaire)->orderByDesc('date_creation')->get();
    }
}
