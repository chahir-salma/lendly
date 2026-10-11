<?php

namespace App\Services;

use App\Enums\StatutAnnonce;
use App\Enums\TypeOffre;
use App\Models\Annonce;
use App\Models\Utilisateur;
use App\Repositories\Contracts\AnnonceRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class AnnonceService
{
    public function __construct(private readonly AnnonceRepositoryInterface $annonceRepository) {}

    /**
     * @param  array<string, mixed>  $donnees
     */
    public function creer(array $donnees, Utilisateur $proprietaire): Annonce
    {
        $typeOffre = TypeOffre::from($donnees['type_offre']);

        return $this->annonceRepository->create([
            'titre' => $donnees['titre'],
            'description' => $donnees['description'],
            'type_offre' => $typeOffre,
            // RG4 : le prix par jour est toujours 0 pour un pret, quoi qu'envoie le client.
            'prix_par_jour' => $typeOffre === TypeOffre::Pret ? 0 : $donnees['prix_par_jour'],
            'ville' => $donnees['ville'] ?? null,
            'latitude' => $donnees['latitude'] ?? null,
            'longitude' => $donnees['longitude'] ?? null,
            'statut' => StatutAnnonce::EnModeration,
            'id_proprietaire' => $proprietaire->id_utilisateur,
            'id_categorie' => $donnees['id_categorie'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $donnees
     */
    public function modifier(Annonce $annonce, array $donnees): Annonce
    {
        if (isset($donnees['type_offre'])) {
            $typeOffre = TypeOffre::from($donnees['type_offre']);
            $donnees['type_offre'] = $typeOffre;

            if ($typeOffre === TypeOffre::Pret) {
                $donnees['prix_par_jour'] = 0;
            }
        }

        $donnees['date_modification'] = now();

        return $this->annonceRepository->update($annonce, $donnees);
    }

    public function supprimer(Annonce $annonce): void
    {
        $this->annonceRepository->delete($annonce);
    }

    /**
     * @param  array<string, mixed>  $filtres
     */
    public function rechercher(array $filtres): LengthAwarePaginator
    {
        return $this->annonceRepository->rechercherPubliees($filtres);
    }

    public function mesAnnonces(Utilisateur $proprietaire): Collection
    {
        return $this->annonceRepository->parProprietaire($proprietaire->id_utilisateur);
    }
}
