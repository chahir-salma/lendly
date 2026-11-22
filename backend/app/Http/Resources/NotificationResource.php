<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_notification,
            'type' => $this->type,
            'titre' => $this->titre,
            'contenu' => $this->contenu,
            'lien' => $this->lien,
            'lue' => $this->lue,
            'date_creation' => $this->date_creation,
        ];
    }
}
