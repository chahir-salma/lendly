<?php

namespace App\Enums;

/**
 * Icones de categorie que le site sait afficher (noms Lucide, voir
 * frontend/src/lib/categories.ts). Ajouter une icone ici demande de
 * l'ajouter aussi cote site.
 */
enum IconeCategorie: string
{
    case Outil = 'wrench';
    case Etincelles = 'sparkles';
    case Pousse = 'sprout';
    case Fete = 'party-popper';
    case Tente = 'tent';
    case Boite = 'box';

    public function libelle(): string
    {
        return match ($this) {
            self::Outil => 'Clé (outillage)',
            self::Etincelles => 'Étincelles (beauté)',
            self::Pousse => 'Pousse (jardinage)',
            self::Fete => 'Cotillons (fête)',
            self::Tente => 'Tente (camping)',
            self::Boite => 'Boîte (autre)',
        };
    }

    /** @return array<string, string> */
    public static function options(): array
    {
        return collect(self::cases())->mapWithKeys(fn (self $icone) => [$icone->value => $icone->libelle()])->all();
    }
}
