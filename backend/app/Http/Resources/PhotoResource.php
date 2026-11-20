<?php

namespace App\Http\Resources;

use App\Support\Stockage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PhotoResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_photo,
            'url' => Stockage::url($this->chemin),
            // Sans variante (GD absent, photo ancienne), on renvoie l'original.
            'url_miniature' => Stockage::url($this->chemin_miniature ?? $this->chemin),
            'url_moyenne' => Stockage::url($this->chemin_moyenne ?? $this->chemin),
            'ordre' => $this->ordre,
            'est_principale' => $this->est_principale,
        ];
    }
}
