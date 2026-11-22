<?php

namespace App\Events;

use App\Models\Notification;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Events\ShouldDispatchAfterCommit;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/** Nouvelle notification : la cloche du destinataire se met a jour sans recharger. */
class NotificationCreee implements ShouldBroadcast, ShouldDispatchAfterCommit
{
    use Dispatchable;
    use InteractsWithSockets;
    use SerializesModels;

    public function __construct(public readonly Notification $notification) {}

    public function broadcastOn(): PrivateChannel
    {
        return new PrivateChannel("utilisateur.{$this->notification->id_utilisateur}");
    }

    public function broadcastAs(): string
    {
        return 'notification.creee';
    }

    /**
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'id' => $this->notification->id_notification,
            'type' => $this->notification->type,
            'titre' => $this->notification->titre,
            'contenu' => $this->notification->contenu,
            'lien' => $this->notification->lien,
        ];
    }
}
