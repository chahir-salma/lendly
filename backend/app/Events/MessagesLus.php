<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * Messages d'une conversation lus : met a jour les compteurs du lecteur
 * (autres onglets) et l'indicateur « Lu » chez l'expediteur.
 */
class MessagesLus implements ShouldBroadcast
{
    use Dispatchable;
    use InteractsWithSockets;

    /**
     * @param  int[]  $idsParticipants
     */
    public function __construct(
        public readonly int $idConversation,
        public readonly int $idLecteur,
        public readonly array $idsParticipants,
    ) {}

    /**
     * @return PrivateChannel[]
     */
    public function broadcastOn(): array
    {
        return array_map(fn (int $id) => new PrivateChannel("utilisateur.{$id}"), $this->idsParticipants);
    }

    public function broadcastAs(): string
    {
        return 'messages.lus';
    }

    /**
     * @return array<string, int>
     */
    public function broadcastWith(): array
    {
        return ['id_conversation' => $this->idConversation, 'id_lecteur' => $this->idLecteur];
    }
}
