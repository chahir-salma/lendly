<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Events\ShouldDispatchAfterCommit;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/** Nouveau message, diffuse en temps reel aux deux participants. */
class MessageEnvoye implements ShouldBroadcast, ShouldDispatchAfterCommit
{
    use Dispatchable;
    use InteractsWithSockets;
    use SerializesModels;

    /**
     * @param  int[]  $idsParticipants
     */
    public function __construct(public readonly Message $message, public readonly array $idsParticipants) {}

    /**
     * @return PrivateChannel[]
     */
    public function broadcastOn(): array
    {
        return array_map(fn (int $id) => new PrivateChannel("utilisateur.{$id}"), $this->idsParticipants);
    }

    public function broadcastAs(): string
    {
        return 'message.envoye';
    }

    /**
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'id' => $this->message->id_message,
            'id_conversation' => $this->message->id_conversation,
            'contenu' => $this->message->contenu,
            'date_envoi' => $this->message->date_envoi?->toJSON(),
            'lu_le' => null,
            'est_systeme' => (bool) $this->message->est_systeme,
            'id_expediteur' => $this->message->id_expediteur,
        ];
    }
}
