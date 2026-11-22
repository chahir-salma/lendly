<?php

namespace App\Repositories\Contracts;

use App\Models\Notification;
use Illuminate\Contracts\Pagination\Paginator;

interface NotificationRepositoryInterface
{
    public function create(array $donnees): Notification;

    /** Notifications d'un utilisateur, les plus recentes d'abord. */
    public function parUtilisateur(int $idUtilisateur, int $parPage): Paginator;

    public function nombreNonLues(int $idUtilisateur): int;

    public function marquerLue(Notification $notification): Notification;

    /** @return int nombre de notifications marquees comme lues */
    public function marquerToutesLues(int $idUtilisateur): int;
}
