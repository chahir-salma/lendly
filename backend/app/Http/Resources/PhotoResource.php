<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class PhotoResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_photo,
            'url' => Storage::disk('public')->url($this->chemin),
            'ordre' => $this->ordre,
            'est_principale' => $this->est_principale,
        ];
    }
}
