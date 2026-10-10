<?php

namespace App\Enums;

enum StatutCompte: string
{
    case Actif = 'actif';
    case Bloque = 'bloque';
    case EnAttente = 'en_attente';
}
