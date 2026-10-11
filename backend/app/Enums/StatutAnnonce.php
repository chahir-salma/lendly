<?php

namespace App\Enums;

enum StatutAnnonce: string
{
    case Brouillon = 'brouillon';
    case EnModeration = 'en_moderation';
    case Publiee = 'publiee';
    case Refusee = 'refusee';
    case Archivee = 'archivee';
}
