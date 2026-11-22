<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * E-mail adresse directement a un utilisateur, hors cloche du site (ex.
 * compte bloque : il ne peut plus se connecter pour lire ses notifications).
 * Meme gabarit que les e-mails de notification.
 */
class MessageCompteMail extends Mailable implements ShouldQueue
{
    use Queueable;
    use SerializesModels;

    public function __construct(
        public readonly string $prenom,
        public readonly string $titre,
        public readonly string $contenu,
        public readonly string $lien = '/contact',
    ) {
        $this->afterCommit();
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->titre.' · Lendly');
    }

    public function content(): Content
    {
        return new Content(
            html: 'mail.notification',
            text: 'mail.notification-texte',
            with: [
                'titre' => $this->titre,
                'contenu' => $this->contenu,
                'url' => rtrim(config('app.frontend_url'), '/').$this->lien,
            ],
        );
    }
}
