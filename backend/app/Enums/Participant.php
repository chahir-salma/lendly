<?php

namespace App\Enums;

/** Les deux parties d'une reservation (reservation.annulee_par). */
enum Participant: string
{
    case Emprunteur = 'emprunteur';
    case Proprietaire = 'proprietaire';
}
