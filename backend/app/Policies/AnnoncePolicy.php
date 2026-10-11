<?php

namespace App\Policies;

use App\Models\Annonce;
use App\Models\Utilisateur;

class AnnoncePolicy
{
    public function update(Utilisateur $utilisateur, Annonce $annonce): bool
    {
        return $utilisateur->id_utilisateur === $annonce->id_proprietaire;
    }

    public function delete(Utilisateur $utilisateur, Annonce $annonce): bool
    {
        return $utilisateur->id_utilisateur === $annonce->id_proprietaire;
    }
}
