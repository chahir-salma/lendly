<?php

namespace App\Policies;

use App\Enums\StatutKyc;
use App\Models\Annonce;
use App\Models\Reservation;
use App\Models\Utilisateur;
use Illuminate\Auth\Access\Response;

class ReservationPolicy
{
    /**
     * Emprunter (demander une reservation) : identite verifiee (aucun
     * echange avant verification) et jamais sur sa propre annonce (RG 8).
     */
    public function create(Utilisateur $utilisateur, Annonce $annonce): Response
    {
        if ($utilisateur->id_utilisateur === $annonce->id_proprietaire) {
            return Response::deny('Vous ne pouvez pas réserver votre propre annonce.');
        }

        if ($utilisateur->statut_kyc !== StatutKyc::Verifie) {
            return Response::deny('Vous devez faire vérifier votre identité avant de réserver.');
        }

        return Response::allow();
    }

    /** Annuler : l'emprunteur ou le proprietaire de l'annonce. */
    public function annuler(Utilisateur $utilisateur, Reservation $reservation): bool
    {
        return $utilisateur->id_utilisateur === $reservation->id_emprunteur
            || $utilisateur->id_utilisateur === $reservation->annonce->id_proprietaire;
    }

    /** Accepter ou refuser : uniquement le proprietaire de l'annonce. */
    public function repondre(Utilisateur $utilisateur, Reservation $reservation): bool
    {
        return $utilisateur->id_utilisateur === $reservation->annonce->id_proprietaire;
    }
}
