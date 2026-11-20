<?php

namespace App\Enums;

/**
 * Expiree : le proprietaire n'a pas repondu dans le delai (24 h apres
 * date_creation). Ce n'est pas un refus ; l'emprunteur est notifie et
 * peut refaire une demande.
 */
enum StatutReservation: string
{
    case EnAttente = 'en_attente';
    case Acceptee = 'acceptee';
    case Refusee = 'refusee';
    case Expiree = 'expiree';
    case Annulee = 'annulee';
    case EnCours = 'en_cours';
    case Terminee = 'terminee';
}
