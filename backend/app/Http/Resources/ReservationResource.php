<?php

namespace App\Http\Resources;

use App\Enums\Participant;
use App\Enums\StatutReservation;
use App\Support\Stockage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReservationResource extends JsonResource
{
    /** Statuts ou l'adresse exacte est communiquee aux deux parties. */
    private const STATUTS_ADRESSE_VISIBLE = [StatutReservation::Acceptee, StatutReservation::EnCours];

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $photo = $this->relationLoaded('annonce')
            ? ($this->annonce->photos->firstWhere('est_principale', true) ?? $this->annonce->photos->first())
            : null;

        return [
            'id' => $this->id_reservation,
            'date_debut' => $this->date_debut->toDateString(),
            'date_fin' => $this->date_fin->toDateString(),
            'nombre_jours' => $this->nombre_jours,
            'prix_total' => $this->prix_total,
            'taux_commission' => $this->taux_commission,
            'montant_commission' => $this->montant_commission,
            // Avant l'acceptation, la commission n'est qu'une estimation.
            'commission_estimee' => $this->statut === StatutReservation::EnAttente,
            'commission_offerte' => (float) $this->taux_commission === 0.0,
            'statut' => $this->statut,
            'date_creation' => $this->date_creation,
            // Regle de gestion 9 : le proprietaire doit repondre avant cette date.
            'date_limite_reponse' => $this->statut === StatutReservation::EnAttente ? $this->date_limite_reponse : null,
            // Regle de gestion 10 : annulation par l'emprunteur remboursee avant cette date.
            'delai_annulation_heures' => $this->delai_annulation_heures,
            'limite_annulation_remboursee' => $this->limiteAnnulationRemboursee(),
            'date_reponse' => $this->date_reponse,
            'date_annulation' => $this->date_annulation,
            'annulee_par' => $this->annulee_par,
            // Annulation apres acceptation : litige ouvert, ou remboursement
            // automatique (effectue a l'etape 6, paiement).
            'litige_ouvert' => (bool) ($this->litiges_exists ?? false),
            'remboursement_automatique' => $this->statut === StatutReservation::Annulee
                && $this->annulee_par === Participant::Emprunteur
                && $this->date_reponse !== null
                && ! ($this->litiges_exists ?? false),
            'annonce' => $this->whenLoaded('annonce', fn () => [
                'id' => $this->annonce->id_annonce,
                'titre' => $this->annonce->titre,
                'ville' => $this->annonce->ville,
                'photo' => $photo ? Stockage::url($photo->chemin_miniature ?? $photo->chemin) : null,
                'proprietaire' => $this->annonce->relationLoaded('proprietaire') ? [
                    'id' => $this->annonce->proprietaire->id_utilisateur,
                    'prenom' => $this->annonce->proprietaire->prenom,
                ] : null,
            ]),
            // Adresse et position exactes : communiquees aux deux parties une
            // fois la reservation acceptee (cette ressource n'est renvoyee
            // qu'au proprietaire et a l'emprunteur).
            'adresse_remise' => $this->when(
                $this->relationLoaded('annonce') && in_array($this->statut, self::STATUTS_ADRESSE_VISIBLE, true),
                fn () => [
                    'ville' => $this->annonce->ville,
                    'quartier' => $this->annonce->quartier,
                    'adresse' => $this->annonce->adresse,
                    'latitude' => $this->annonce->latitude,
                    'longitude' => $this->annonce->longitude,
                ],
            ),
            'emprunteur' => $this->whenLoaded('emprunteur', fn () => [
                'id' => $this->emprunteur->id_utilisateur,
                'prenom' => $this->emprunteur->prenom,
                'nom' => mb_substr($this->emprunteur->nom, 0, 1).'.',
            ]),
        ];
    }
}
