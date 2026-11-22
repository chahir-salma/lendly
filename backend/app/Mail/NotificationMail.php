<?php

namespace App\Mail;

use App\Models\Notification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * E-mail transactionnel qui reprend une notification du site (demande
 * recue, reponse, annulation, verification d'identite...). Envoye en file
 * d'attente, une fois la transaction validee.
 */
class NotificationMail extends Mailable implements ShouldQueue
{
    use Queueable;
    use SerializesModels;

    public function __construct(public readonly Notification $notification, public readonly string $prenom)
    {
        $this->afterCommit();
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->notification->titre.' · Lendly');
    }

    public function content(): Content
    {
        return new Content(
            html: 'mail.notification',
            text: 'mail.notification-texte',
            with: [
                'titre' => $this->notification->titre,
                'contenu' => $this->notification->contenu,
                'url' => rtrim(config('app.frontend_url'), '/').($this->notification->lien ?? '/'),
            ],
        );
    }
}
