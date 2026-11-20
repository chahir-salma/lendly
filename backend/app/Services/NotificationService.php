<?php

namespace App\Services;

use App\Models\Notification;
use App\Repositories\Contracts\NotificationRepositoryInterface;

/**
 * Notifications des utilisateurs. A l'etape 4 elles sont seulement
 * enregistrees en base ; l'affichage (cloche) et l'envoi par e-mail
 * arrivent a l'etape 5.
 */
class NotificationService
{
    public function __construct(private readonly NotificationRepositoryInterface $notificationRepository) {}

    public function notifier(int $idUtilisateur, string $type, string $titre, string $contenu): Notification
    {
        return $this->notificationRepository->create([
            'type' => $type,
            'titre' => $titre,
            'contenu' => $contenu,
            'lue' => false,
            'id_utilisateur' => $idUtilisateur,
        ]);
    }
}
