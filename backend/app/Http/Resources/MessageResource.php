<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_message,
            'id_conversation' => $this->id_conversation,
            'contenu' => $this->contenu,
            'date_envoi' => $this->date_envoi,
            'lu_le' => $this->lu_le,
            'est_systeme' => $this->est_systeme,
            'id_expediteur' => $this->id_expediteur,
            'de_moi' => $request->user()?->id_utilisateur === $this->id_expediteur,
        ];
    }
}
