<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Message envoye depuis le formulaire de contact du site, adresse a
 * l'equipe Lendly. "Repondre" renvoie directement a l'expediteur.
 */
class MessageContactMail extends Mailable
{
    use Queueable;
    use SerializesModels;

    /**
     * @param  array{nom: string, email: string, telephone?: string|null, sujet: string, message: string}  $donnees
     */
    public function __construct(public readonly array $donnees) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [new Address($this->donnees['email'], $this->donnees['nom'])],
            subject: '[Contact Lendly] '.$this->donnees['sujet'],
        );
    }

    public function content(): Content
    {
        return new Content(text: 'mail.message-contact');
    }
}
