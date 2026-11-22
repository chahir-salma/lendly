<?php

namespace App\Enums;

/** Permissions du back-office, attribuees par role (voir RoleAdmin). */
enum PermissionAdmin: string
{
    case UtilisateursConsulter = 'utilisateurs.consulter';
    case UtilisateursBloquer = 'utilisateurs.bloquer';
    case KycConsulter = 'kyc.consulter';
    case KycDecider = 'kyc.decider';
    case AnnoncesModerer = 'annonces.moderer';
    case CataloguesGerer = 'catalogues.gerer';
    case AdministrateursGerer = 'administrateurs.gerer';
    case JournalConsulter = 'journal.consulter';
    case TableauDeBord = 'tableau_de_bord';
}
