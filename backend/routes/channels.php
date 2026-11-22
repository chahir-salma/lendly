<?php

use App\Models\Utilisateur;
use Illuminate\Support\Facades\Broadcast;

/*
| Canal prive de chaque utilisateur : nouveaux messages, messages lus et
| notifications. Seul l'utilisateur lui-meme peut s'y abonner.
*/
Broadcast::channel('utilisateur.{idUtilisateur}', function (Utilisateur $utilisateur, int $idUtilisateur) {
    return $utilisateur->id_utilisateur === $idUtilisateur;
});
