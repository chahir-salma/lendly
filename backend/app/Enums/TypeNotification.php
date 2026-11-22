<?php

namespace App\Enums;

/** Types de notifications envoyees aux utilisateurs (cloche du site et e-mail). */
enum TypeNotification: string
{
    case ReservationDemandee = 'reservation_demandee';
    case ReservationAcceptee = 'reservation_acceptee';
    case ReservationRefusee = 'reservation_refusee';
    case ReservationExpiree = 'reservation_expiree';
    case ReservationAnnulee = 'reservation_annulee';
    case LitigeOuvert = 'litige_ouvert';
    case NouveauMessage = 'nouveau_message';
    case IdentiteValidee = 'identite_validee';
    case DossierACompleter = 'dossier_a_completer';
    case AnnoncePubliee = 'annonce_publiee';
    case AnnonceRefusee = 'annonce_refusee';
    case AnnonceRetiree = 'annonce_retiree';

    /**
     * Envoi immediat par e-mail en plus de la cloche. Les nouveaux messages
     * font exception : un seul e-mail groupe, s'ils restent non lus.
     */
    public function envoyeParEmailImmediatement(): bool
    {
        return $this !== self::NouveauMessage;
    }
}
