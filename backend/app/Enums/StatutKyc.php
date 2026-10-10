<?php

namespace App\Enums;

enum StatutKyc: string
{
    case NonVerifie = 'non_verifie';
    case EnAttente = 'en_attente';
    case Verifie = 'verifie';
    case Refuse = 'refuse';
}
