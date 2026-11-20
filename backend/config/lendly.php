<?php

/*
| Reglages metier de Lendly qui ne relevent pas du back-office (les
| parametres modifiables par l'equipe, comme le taux de commission, sont
| dans la table "parametre").
*/

return [

    // Regle de gestion 9 : delai laisse au proprietaire pour repondre a
    // une demande de reservation avant qu'elle n'expire.
    'delai_reponse_heures' => (int) env('LENDLY_DELAI_REPONSE_HEURES', 24),

];
