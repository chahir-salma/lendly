<?php

namespace App\Policies;

use App\Enums\StatutAnnonce;
use App\Enums\StatutKyc;
use App\Models\Annonce;
use App\Models\Conversation;
use App\Models\Utilisateur;
use Illuminate\Auth\Access\Response;

class ConversationPolicy
{
    /**
     * Contacter le proprietaire : identite verifiee (aucun echange avant
     * verification), annonce en ligne et jamais sa propre annonce.
     */
    public function create(Utilisateur $utilisateur, Annonce $annonce): Response
    {
        if ($utilisateur->id_utilisateur === $annonce->id_proprietaire) {
            return Response::deny('Vous ne pouvez pas vous écrire à vous-même.');
        }

        if ($utilisateur->statut_kyc !== StatutKyc::Verifie) {
            return Response::deny('Vous devez faire vérifier votre identité avant d’envoyer un message.');
        }

        if ($annonce->statut !== StatutAnnonce::Publiee) {
            return Response::denyAsNotFound();
        }

        return Response::allow();
    }

    /** Lire une conversation : ses deux participants uniquement. */
    public function view(Utilisateur $utilisateur, Conversation $conversation): Response
    {
        return $conversation->aPourParticipant($utilisateur->id_utilisateur)
            ? Response::allow()
            : Response::denyAsNotFound();
    }

    /** Repondre : participant a l'identite verifiee. */
    public function envoyer(Utilisateur $utilisateur, Conversation $conversation): Response
    {
        if (! $conversation->aPourParticipant($utilisateur->id_utilisateur)) {
            return Response::denyAsNotFound();
        }

        if ($utilisateur->statut_kyc !== StatutKyc::Verifie) {
            return Response::deny('Vous devez faire vérifier votre identité avant d’envoyer un message.');
        }

        return Response::allow();
    }
}
