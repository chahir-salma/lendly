<?php

namespace App\Http\Resources;

use App\Support\Stockage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $idUtilisateur = $request->user()->id_utilisateur;
        $suisInitiateur = $idUtilisateur === $this->id_initiateur;
        $interlocuteur = $suisInitiateur ? $this->annonce->proprietaire : $this->initiateur;
        $photo = $this->annonce->relationLoaded('photos')
            ? ($this->annonce->photos->firstWhere('est_principale', true) ?? $this->annonce->photos->first())
            : null;

        return [
            'id' => $this->id_conversation,
            // Role de l'utilisateur connecte dans cet echange.
            'mon_role' => $suisInitiateur ? 'emprunteur' : 'proprietaire',
            'annonce' => [
                'id' => $this->annonce->id_annonce,
                'titre' => $this->annonce->titre,
                'ville' => $this->annonce->ville,
                'photo' => $photo ? Stockage::url($photo->chemin_miniature ?? $photo->chemin) : null,
            ],
            // Informations publiques uniquement : prenom et initiale du nom.
            'interlocuteur' => [
                'id' => $interlocuteur->id_utilisateur,
                'prenom' => $interlocuteur->prenom,
                'nom' => mb_substr($interlocuteur->nom, 0, 1).'.',
                'photo_profil' => Stockage::url($interlocuteur->photo_profil),
            ],
            'dernier_message' => $this->whenLoaded('dernierMessage', fn () => $this->dernierMessage
                ? new MessageResource($this->dernierMessage)
                : null),
            'non_lus' => (int) ($this->non_lus ?? 0),
            'date_creation' => $this->date_creation,
        ];
    }
}
