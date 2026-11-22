<?php

namespace App\Enums;

/**
 * Roles des administrateurs (table "role", colonne nom). Un administrateur a
 * un seul role (regle de gestion 20), qui definit ses permissions.
 */
enum RoleAdmin: string
{
    case SuperAdmin = 'super_admin';
    case Moderateur = 'moderateur';
    case Support = 'support';

    public function libelle(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super-administrateur',
            self::Moderateur => 'Modérateur',
            self::Support => 'Support',
        };
    }

    /**
     * @return PermissionAdmin[]
     */
    public function permissions(): array
    {
        return match ($this) {
            self::SuperAdmin => PermissionAdmin::cases(),
            self::Moderateur => [
                PermissionAdmin::TableauDeBord,
                PermissionAdmin::AnnoncesModerer,
                PermissionAdmin::KycConsulter,
                PermissionAdmin::KycDecider,
                PermissionAdmin::CataloguesGerer,
            ],
            self::Support => [
                PermissionAdmin::TableauDeBord,
                PermissionAdmin::UtilisateursConsulter,
                PermissionAdmin::UtilisateursBloquer,
            ],
        };
    }
}
