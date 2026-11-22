<?php

namespace App\Services;

use App\Enums\TypeNotification;
use App\Events\NotificationCreee;
use App\Mail\NotificationMail;
use App\Models\Notification;
use App\Models\Utilisateur;
use App\Repositories\Contracts\NotificationRepositoryInterface;
use App\Repositories\Contracts\UtilisateurRepositoryInterface;
use Illuminate\Contracts\Pagination\Paginator;
use Illuminate\Support\Facades\Mail;

/**
 * Notifications des utilisateurs : enregistrees en base, affichees dans
 * la cloche du site et envoyees par e-mail (file d'attente, apres
 * validation de la transaction).
 */
class NotificationService
{
    private const PAR_PAGE = 20;

    public function __construct(
        private readonly NotificationRepositoryInterface $notificationRepository,
        private readonly UtilisateurRepositoryInterface $utilisateurRepository,
    ) {}

    /**
     * @param  string|null  $lien  page du site vers laquelle renvoie la notification
     */
    public function notifier(int $idUtilisateur, TypeNotification $type, string $titre, string $contenu, ?string $lien = null): Notification
    {
        $notification = $this->notificationRepository->create([
            'type' => $type,
            'titre' => $titre,
            'contenu' => $contenu,
            'lien' => $lien,
            'lue' => false,
            'id_utilisateur' => $idUtilisateur,
        ]);

        NotificationCreee::dispatch($notification);

        if ($type->envoyeParEmailImmediatement()) {
            $this->envoyerParEmail($notification);
        }

        return $notification;
    }

    /** Envoie la notification par e-mail a son destinataire (file d'attente). */
    public function envoyerParEmail(Notification $notification): void
    {
        $destinataire = $this->utilisateurRepository->findById($notification->id_utilisateur);

        if ($destinataire?->email) {
            Mail::to($destinataire->email)->queue(new NotificationMail($notification, $destinataire->prenom));
        }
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
