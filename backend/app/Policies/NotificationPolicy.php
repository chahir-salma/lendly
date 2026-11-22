<?php

namespace App\Policies;

use App\Models\Notification;
use App\Models\Utilisateur;

class NotificationPolicy
{
    /** Chaque utilisateur ne gere que ses propres notifications (RG 21). */
    public function update(Utilisateur $utilisateur, Notification $notification): bool
    {
        return $notification->id_utilisateur === $utilisateur->id_utilisateur;
    }
}
