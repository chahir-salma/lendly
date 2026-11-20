<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class UtilisateurResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_utilisateur,
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'email' => $this->email,
            'telephone' => $this->telephone,
            'ville' => $this->ville,
            'photo_profil' => $this->photo_profil ? Storage::disk('public')->url($this->photo_profil) : null,
            'type_compte' => $this->type_compte,
            'id_secteur' => $this->id_secteur,
            'statut_compte' => $this->statut_compte,
            'statut_kyc' => $this->statut_kyc,
            'date_inscription' => $this->date_inscription,
        ];
    }
}
