<?php

namespace App\Services;

use App\Enums\StatutAnnonce;
use App\Models\Annonce;
use App\Models\Utilisateur;
use App\Repositories\Contracts\AnnonceRepositoryInterface;
use Illuminate\Contracts\Pagination\Paginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class AnnonceService
{
    /** Statuts qu'une modification renvoie en moderation (regle de gestion 7). */
    private const STATUTS_A_REMODERER = [StatutAnnonce::Publiee, StatutAnnonce::Refusee];

    public function __construct(
        private readonly AnnonceRepositoryInterface $annonceRepository,
        private readonly ReservationService $reservationService,
    ) {}

    /**
     * @param  array<string, mixed>  $donnees
     */
    public function creer(array $donnees, Utilisateur $proprietaire): Annonce
    {
        return $this->annonceRepository->create([
            'titre' => $donnees['titre'],
            'description' => $donnees['description'],
            'prix_par_jour' => $donnees['prix_par_jour'],
            'ville' => $donnees['ville'] ?? null,
            'quartier' => $donnees['quartier'] ?? null,
            'adresse' => $donnees['adresse'] ?? null,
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
        $donnees['date_modification'] = now();

        if (in_array($annonce->statut, self::STATUTS_A_REMODERER, true)) {
            $donnees['statut'] = StatutAnnonce::EnModeration;
        }

        return $this->annonceRepository->update($annonce, $donnees);
    }

    /**
     * Pour la page de detail : autres annonces du proprietaire et annonces
     * similaires (meme categorie, autres proprietaires).
     *
     * @return array{proprietaire: Collection, similaires: Collection}
     */
    public function suggestions(Annonce $annonce): array
    {
        return [
            'proprietaire' => $this->annonceRepository->publieesDuProprietaire($annonce->id_proprietaire, $annonce->id_annonce, 4),
            'similaires' => $this->annonceRepository->publieesDeLaCategorie($annonce->id_categorie, $annonce->id_proprietaire, 4),
        ];
    }

    /**
     * Regle de gestion 7 : toute modification d'une annonce publiee ou
     * refusee (y compris ses photos) la renvoie en moderation, comme une
     * nouvelle annonce. A appeler apres chaque changement de photo.
     */
    public function signalerModification(Annonce $annonce): void
    {
        $donnees = ['date_modification' => now()];

        if (in_array($annonce->statut, self::STATUTS_A_REMODERER, true)) {
            $donnees['statut'] = StatutAnnonce::EnModeration;
        }

        $this->annonceRepository->update($annonce, $donnees);
    }

    /**
     * Supprime l'annonce, ou l'archive si elle a deja des reservations ou
     * des conversations (l'historique des echanges est conserve) : elle
     * est alors retiree du site, et ses demandes en attente sont refusees
     * automatiquement (les reservations acceptees continuent).
     *
     * @return 'supprimee'|'archivee'
     */
    public function supprimer(Annonce $annonce): string
    {
        if ($this->annonceRepository->aDesEchanges($annonce)) {
            DB::transaction(function () use ($annonce) {
                $this->annonceRepository->update($annonce, [
                    'statut' => StatutAnnonce::Archivee,
                    'date_modification' => now(),
                ]);
                $this->reservationService->refuserDemandesDeLAnnonce($annonce);
            });

            return 'archivee';
        }

        $this->annonceRepository->delete($annonce);

        return 'supprimee';
    }

    /**
     * @param  array<string, mixed>  $filtres
     */
    public function rechercher(array $filtres): Paginator
    {
        return $this->annonceRepository->rechercherPubliees($filtres);
    }

    public function mesAnnonces(Utilisateur $proprietaire): Collection
    {
        return $this->annonceRepository->parProprietaire($proprietaire->id_utilisateur);
    }
}
