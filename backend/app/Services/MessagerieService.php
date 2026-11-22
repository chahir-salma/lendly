<?php

namespace App\Services;

use App\Enums\TypeNotification;
use App\Events\MessageEnvoye;
use App\Events\MessagesLus;
use App\Jobs\EnvoyerEmailMessagesNonLus;
use App\Models\Annonce;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\Reservation;
use App\Models\Utilisateur;
use App\Repositories\Contracts\ConversationRepositoryInterface;
use App\Repositories\Contracts\MessageRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Messagerie entre un membre interesse et le proprietaire d'une annonce
 * (regle de gestion 15). Les autorisations (participants, identite
 * verifiee) sont dans ConversationPolicy.
 */
class MessagerieService
{
    /** Nombre de messages par page. */
    public const PAR_PAGE = 30;

    public function __construct(
        private readonly ConversationRepositoryInterface $conversationRepository,
        private readonly MessageRepositoryInterface $messageRepository,
        private readonly ParametreService $parametreService,
        private readonly NotificationService $notificationService,
    ) {}

    /**
     * Premier contact depuis une annonce : la conversation est unique par
     * couple (annonce, membre) ; si elle existe deja, le message s'y ajoute.
     */
    public function demarrer(Utilisateur $initiateur, Annonce $annonce, string $contenu): Message
    {
        return DB::transaction(function () use ($initiateur, $annonce, $contenu) {
            $conversation = $this->conversationRepository->trouverOuCreer($annonce->id_annonce, $initiateur->id_utilisateur);

            return $this->envoyer($initiateur, $conversation, $contenu);
        });
    }

    public function envoyer(Utilisateur $expediteur, Conversation $conversation, string $contenu): Message
    {
        $idDestinataire = $conversation->idInterlocuteur($expediteur->id_utilisateur);
        // E-mail groupe : programme seulement au premier message non lu, pour
        // n'envoyer qu'un e-mail par serie de messages.
        $premierNonLu = $this->messageRepository->nombreNonLusDans($conversation->id_conversation, $idDestinataire) === 0;

        $message = $this->messageRepository->create([
            'contenu' => trim($contenu),
            'date_envoi' => now(),
            'est_systeme' => false,
            'id_conversation' => $conversation->id_conversation,
            'id_expediteur' => $expediteur->id_utilisateur,
        ]);

        if ($premierNonLu) {
            EnvoyerEmailMessagesNonLus::dispatch($conversation->id_conversation, $idDestinataire)
                ->delay(now()->addMinutes($this->parametreService->delaiEmailMessageMinutes()))
                ->afterCommit();
        }

        MessageEnvoye::dispatch($message, $this->participants($conversation));

        return $message;
    }

    /**
     * Message automatique a l'acceptation : l'adresse de remise apparait
     * dans la conversation, envoyee au nom du proprietaire.
     */
    public function envoyerAdresseRemise(Reservation $reservation): Message
    {
        $annonce = $reservation->annonce;
        $conversation = $this->conversationRepository->trouverOuCreer($annonce->id_annonce, $reservation->id_emprunteur);
        $periode = "du {$reservation->date_debut->format('d/m/Y')} au {$reservation->date_fin->format('d/m/Y')}";
        $adresse = implode(', ', array_filter([$annonce->adresse, $annonce->quartier, $annonce->ville]));

        $lignes = ["Réservation acceptée {$periode}."];
        $lignes[] = $annonce->adresse || $annonce->quartier
            ? "Adresse de remise : {$adresse}."
            : 'Adresse non renseignée : convenez ici du lieu de remise.';
        if ($annonce->latitude !== null && $annonce->longitude !== null) {
            $lignes[] = "Position : https://www.openstreetmap.org/?mlat={$annonce->latitude}&mlon={$annonce->longitude}#map=17/{$annonce->latitude}/{$annonce->longitude}";
        }
        $lignes[] = 'Convenez ici de l’heure de remise.';

        $message = $this->messageRepository->create([
            'contenu' => implode("\n", $lignes),
            'date_envoi' => now(),
            'est_systeme' => true,
            'id_conversation' => $conversation->id_conversation,
            'id_expediteur' => $annonce->id_proprietaire,
        ]);

        MessageEnvoye::dispatch($message, [$reservation->id_emprunteur, $annonce->id_proprietaire]);

        return $message;
    }

    /**
     * @return int[] initiateur et proprietaire de l'annonce
     */
    private function participants(Conversation $conversation): array
    {
        return [$conversation->id_initiateur, $conversation->idProprietaire()];
    }

    /**
     * Appelee apres le delai (file d'attente) : si des messages sont restes
     * non lus, une seule notification et un seul e-mail les regroupent.
     */
    public function notifierMessagesNonLus(int $idConversation, int $idDestinataire): void
    {
        $conversation = $this->conversationRepository->trouverParId($idConversation);
        if (! $conversation || ! $conversation->aPourParticipant($idDestinataire)) {
            return;
        }

        $nombre = $this->messageRepository->nombreNonLusDans($idConversation, $idDestinataire);
        if ($nombre === 0) {
            return;
        }

        $expediteur = $idDestinataire === $conversation->id_initiateur
            ? $conversation->annonce->proprietaire
            : $conversation->initiateur;
        $messages = $nombre > 1 ? "{$nombre} messages" : 'un message';

        $notification = $this->notificationService->notifier(
            $idDestinataire,
            TypeNotification::NouveauMessage,
            "Nouveau message de {$expediteur->prenom}",
            "{$expediteur->prenom} vous a envoyé {$messages} à propos de « {$conversation->annonce->titre} ».",
            "/messages/{$idConversation}",
        );
        $this->notificationService->envoyerParEmail($notification);
    }

    public function conversations(Utilisateur $utilisateur): Collection
    {
        return $this->conversationRepository->parParticipant($utilisateur->id_utilisateur);
    }

    /** Conversation existante entre un membre et une annonce (null si aucun echange). */
    public function conversationPourAnnonce(Utilisateur $utilisateur, Annonce $annonce): ?Conversation
    {
        return $this->conversationRepository->trouver($annonce->id_annonce, $utilisateur->id_utilisateur);
    }

    public function messages(Conversation $conversation, ?int $avantIdMessage): Collection
    {
        return $this->messageRepository->page($conversation->id_conversation, $avantIdMessage, self::PAR_PAGE);
    }

    public function marquerLus(Conversation $conversation, Utilisateur $lecteur): int
    {
        $nombre = $this->messageRepository->marquerLus($conversation->id_conversation, $lecteur->id_utilisateur);

        if ($nombre > 0) {
            MessagesLus::dispatch($conversation->id_conversation, $lecteur->id_utilisateur, $this->participants($conversation));
        }

        return $nombre;
    }

    public function nombreNonLus(Utilisateur $utilisateur): int
    {
        return $this->messageRepository->nombreNonLus($utilisateur->id_utilisateur);
    }

    public function nombreNonLusDans(Conversation $conversation, int $idDestinataire): int
    {
        return $this->messageRepository->nombreNonLusDans($conversation->id_conversation, $idDestinataire);
    }
}
