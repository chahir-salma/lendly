<?php

namespace App\Policies;

use App\Enums\StatutKyc;
use App\Models\Annonce;
use App\Models\Utilisateur;
use Illuminate\Auth\Access\Response;

class AnnoncePolicy
{
    /**
     * Preter (publier une annonce) exige une identite verifiee : aucun
     * echange avant verification (cadrage client).
     */
    public function create(Utilisateur $utilisateur): Response
    {
        return $utilisateur->statut_kyc === StatutKyc::Verifie
            ? Response::allow()
            : Response::deny('Vous devez faire verifier votre identite avant de publier une annonce.');
    }

    public function update(Utilisateur $utilisateur, Annonce $annonce): bool
    {
        return $utilisateur->id_utilisateur === $annonce->id_proprietaire;
    }

    public function delete(Utilisateur $utilisateur, Annonce $annonce): bool
    {
        return $utilisateur->id_utilisateur === $annonce->id_proprietaire;
    }
}
