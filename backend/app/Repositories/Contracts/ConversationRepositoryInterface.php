<?php

namespace App\Repositories\Contracts;

use App\Models\Conversation;
use Illuminate\Database\Eloquent\Collection;

interface ConversationRepositoryInterface
{
    /** Conversation unique par couple (annonce, initiateur), creee si besoin (RG 15). */
    public function trouverOuCreer(int $idAnnonce, int $idInitiateur): Conversation;

    public function trouver(int $idAnnonce, int $idInitiateur): ?Conversation;

    public function trouverParId(int $idConversation): ?Conversation;

    /**
     * Conversations d'un utilisateur (initiateur ou proprietaire de
     * l'annonce), la plus recemment active d'abord, avec le dernier message
     * et le nombre de messages non lus.
     */
    public function parParticipant(int $idUtilisateur): Collection;
}
