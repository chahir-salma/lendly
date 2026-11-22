<?php

namespace App\Enums;

enum StatutLitige: string
{
    case Ouvert = 'ouvert';
    case EnCours = 'en_cours';
    case Resolu = 'resolu';
    case Clos = 'clos';
}
