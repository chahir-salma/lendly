<?php

namespace App\Enums;

/** Actions d'administration inscrites dans journal_admin (regle de gestion 20). */
enum ActionJournal: string
{
    case UtilisateurBloque = 'utilisateur.bloque';
    case UtilisateurDebloque = 'utilisateur.debloque';
    case KycPieceConsultee = 'kyc.piece_consultee';
    case KycValide = 'kyc.valide';
    case KycACompleter = 'kyc.a_completer';
    case AnnoncePubliee = 'annonce.publiee';
    case AnnonceRefusee = 'annonce.refusee';
    case AnnonceRetiree = 'annonce.retiree';
    case CategorieCreee = 'categorie.creee';
    case CategorieModifiee = 'categorie.modifiee';
    case CategorieSupprimee = 'categorie.supprimee';
    case SecteurCree = 'secteur.cree';
    case SecteurModifie = 'secteur.modifie';
    case SecteurSupprime = 'secteur.supprime';
    case AdministrateurCree = 'administrateur.cree';
    case AdministrateurModifie = 'administrateur.modifie';

    public function libelle(): string
    {
        return match ($this) {
            self::UtilisateurBloque => 'Utilisateur bloqué',
            self::UtilisateurDebloque => 'Utilisateur débloqué',
            self::KycPieceConsultee => 'Pièce d’identité consultée',
            self::KycValide => 'Identité validée',
            self::KycACompleter => 'Dossier à compléter',
            self::AnnoncePubliee => 'Annonce publiée',
            self::AnnonceRefusee => 'Annonce refusée',
            self::AnnonceRetiree => 'Annonce retirée',
            self::CategorieCreee => 'Catégorie créée',
            self::CategorieModifiee => 'Catégorie modifiée',
            self::CategorieSupprimee => 'Catégorie supprimée',
            self::SecteurCree => 'Secteur créé',
            self::SecteurModifie => 'Secteur modifié',
            self::SecteurSupprime => 'Secteur supprimé',
            self::AdministrateurCree => 'Administrateur créé',
            self::AdministrateurModifie => 'Administrateur modifié',
        };
    }
}
