<?php

namespace App\Repositories\Contracts;

interface ParametreRepositoryInterface
{
    /** Valeur brute d'un parametre, null s'il n'existe pas. */
    public function valeur(string $cle): ?string;
}
