<?php

namespace App\Jobs;

use App\Services\MessagerieService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/**
 * Lance apres le delai "delai_email_message_minutes" : un seul e-mail (et
 * une notification) si des messages de la conversation sont restes non lus.
 */
class EnvoyerEmailMessagesNonLus implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly int $idConversation, public readonly int $idDestinataire) {}

    public function handle(MessagerieService $messagerieService): void
    {
        $messagerieService->notifierMessagesNonLus($this->idConversation, $this->idDestinataire);
    }
}
