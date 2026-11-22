<?php

namespace App\Repositories\Contracts;

use App\Models\Message;
use Illuminate\Database\Eloquent\Collection;

interface MessageRepositoryInterface
{
    public function create(array $donnees): Message;

    /**
     * Messages d'une conversation, du plus recent au plus ancien, avant le
     * message donne (pagination par curseur).
     */
    public function page(int $idConversation, ?int $avantIdMessage, int $nombre): Collection;

    /** Messages non lus recus par l'utilisateur dans la conversation. */
    public function nombreNonLusDans(int $idConversation, int $idDestinataire): int;

    /** Total des messages non lus recus par l'utilisateur. */
    public function nombreNonLus(int $idUtilisateur): int;

    /** @return int nombre de messages marques comme lus */
    public function marquerLus(int $idConversation, int $idDestinataire): int;
}
