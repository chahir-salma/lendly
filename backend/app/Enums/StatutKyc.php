<?php

namespace App\Enums;

/**
 * Statut de verification d'identite, partage par utilisateur.statut_kyc
 * et verification_kyc.statut. NonVerifie ne concerne que l'utilisateur
 * (aucun dossier depose). ACompleter remplace un refus : des pieces sont
 * a renvoyer, et un nouveau depot repasse en EnAttente.
 */
enum StatutKyc: string
{
    case NonVerifie = 'non_verifie';
    case EnAttente = 'en_attente';
    case Verifie = 'verifie';
    case ACompleter = 'a_completer';
}
