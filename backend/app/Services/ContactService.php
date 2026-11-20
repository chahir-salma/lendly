<?php

namespace App\Services;

use App\Exceptions\ContactNonConfigureException;
use App\Mail\MessageContactMail;
use Illuminate\Support\Facades\Mail;

class ContactService
{
    /**
     * Transmet un message du formulaire de contact a l'adresse de l'equipe
     * (CONTACT_EMAIL). Aucun stockage en base : ce n'est pas un ticket de
     * support (ceux-ci sont reserves aux utilisateurs connectes).
     *
     * @param  array{nom: string, email: string, telephone?: string|null, sujet: string, message: string}  $donnees
     *
     * @throws ContactNonConfigureException si l'adresse de destination n'est pas configuree
     */
    public function envoyer(array $donnees): void
    {
        $destinataire = config('services.contact.email');

        if (empty($destinataire)) {
            throw new ContactNonConfigureException;
        }

        Mail::to($destinataire)->send(new MessageContactMail($donnees));
    }
}
