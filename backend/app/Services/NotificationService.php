<?php

namespace App\Services;

use App\Enums\TypeNotification;
use App\Models\Notification;
use App\Models\Utilisateur;
use App\Repositories\Contracts\NotificationRepositoryInterface;
use Illuminate\Contracts\Pagination\Paginator;

/**
 * Notifications des utilisateurs : enregistrees en base et affichees dans
 * la cloche du site.
 */
class NotificationService
{
    private const PAR_PAGE = 20;

    public function __construct(private readonly NotificationRepositoryInterface $notificationRepository) {}

    /**
     * @param  string|null  $lien  page du site vers laquelle renvoie la notification
     */
    public function notifier(int $idUtilisateur, TypeNotification $type, string $titre, string $contenu, ?string $lien = null): Notification
    {
        return $this->notificationRepository->create([
            'type' => $type,
            'titre' => $titre,
            'contenu' => $contenu,
            'lien' => $lien,
            'lue' => false,
            'id_utilisateur' => $idUtilisateur,
        ]);
    }

    public function lister(Utilisateur $utilisateur): Paginator
    {
        return $this->notificationRepository->parUtilisateur($utilisateur->id_utilisateur, self::PAR_PAGE);
    }

    public function nombreNonLues(Utilisateur $utilisateur): int
    {
        return $this->notificationRepository->nombreNonLues($utilisateur->id_utilisateur);
    }

    public function marquerLue(Notification $notification): Notification
    {
        return $this->notificationRepository->marquerLue($notification);
    }

    public function marquerToutesLues(Utilisateur $utilisateur): int
    {
        return $this->notificationRepository->marquerToutesLues($utilisateur->id_utilisateur);
    }
}
