<?php

namespace App\Repositories;

use App\Models\Notification;
use App\Repositories\Contracts\NotificationRepositoryInterface;
use Illuminate\Contracts\Pagination\Paginator;

class NotificationRepository implements NotificationRepositoryInterface
{
    public function create(array $donnees): Notification
    {
        return Notification::create($donnees);
    }

    public function parUtilisateur(int $idUtilisateur, int $parPage): Paginator
    {
        return Notification::query()
            ->where('id_utilisateur', $idUtilisateur)
            ->orderByDesc('date_creation')
            ->orderByDesc('id_notification')
            ->simplePaginate($parPage);
    }

    public function nombreNonLues(int $idUtilisateur): int
    {
        return Notification::query()->where('id_utilisateur', $idUtilisateur)->where('lue', false)->count();
    }

    public function marquerLue(Notification $notification): Notification
    {
        if (! $notification->lue) {
            $notification->update(['lue' => true]);
        }

        return $notification;
    }

    public function marquerToutesLues(int $idUtilisateur): int
    {
        return Notification::query()
            ->where('id_utilisateur', $idUtilisateur)
            ->where('lue', false)
            ->update(['lue' => true]);
    }
}
