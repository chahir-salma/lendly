<?php

namespace App\Http\Resources;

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
            'type_offre' => $this->type_offre,
            'prix_par_jour' => $this->prix_par_jour,
            'ville' => $this->ville,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'distance_km' => $this->distance_km ?? null,
            'statut' => $this->statut,
            'motif_refus' => $this->motif_refus,
            'categorie' => new CategorieResource($this->whenLoaded('categorie')),
            'photos' => PhotoResource::collection($this->whenLoaded('photos')),
            'proprietaire' => $this->whenLoaded('proprietaire', fn () => [
                'id' => $this->proprietaire->id_utilisateur,
                'nom' => $this->proprietaire->nom,
                'prenom' => $this->proprietaire->prenom,
            ]),
            'date_creation' => $this->date_creation,
            'date_modification' => $this->date_modification,
        ];
    }
}
