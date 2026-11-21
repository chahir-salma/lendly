<?php

namespace App\Http\Resources;

use App\Enums\StatutKyc;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AnnonceResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_annonce,
            'titre' => $this->titre,
            'description' => $this->description,
            'prix_par_jour' => $this->prix_par_jour,
            'ville' => $this->ville,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'distance_km' => $this->distance_km ?? null,
            'statut' => $this->statut,
            'motif_refus' => $this->motif_refus,
            'categorie' => new CategorieResource($this->whenLoaded('categorie')),
            'photos' => PhotoResource::collection($this->whenLoaded('photos')),
            // Informations publiques uniquement : prenom, initiale du nom, ville.
            'proprietaire' => $this->whenLoaded('proprietaire', fn () => [
                'id' => $this->proprietaire->id_utilisateur,
                'prenom' => $this->proprietaire->prenom,
                'nom' => mb_substr($this->proprietaire->nom, 0, 1).'.',
                'ville' => $this->proprietaire->ville,
                'verifie' => $this->proprietaire->statut_kyc === StatutKyc::Verifie,
                'membre_depuis' => $this->proprietaire->date_inscription,
                'nombre_avis' => $this->proprietaire->avis_recus_count,
                'note_moyenne' => $this->proprietaire->avis_recus_avg_note !== null
                    ? round((float) $this->proprietaire->avis_recus_avg_note, 1)
                    : null,
            ]),
            'date_creation' => $this->date_creation,
            'date_modification' => $this->date_modification,
        ];
    }
}
