import { Package, PartyPopper, Sparkles, Sprout, Tent, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Categorie } from '../types/categorie'

/**
 * Icone d'une categorie, d'apres sa colonne `icone` (nom d'icone Lucide
 * saisi en back-office). Les categories viennent de l'API : une icone
 * inconnue ici retombe sur l'icone par defaut.
 */
const iconesParNom: Record<string, LucideIcon> = {
  wrench: Wrench,
  sparkles: Sparkles,
  sprout: Sprout,
  'party-popper': PartyPopper,
  tent: Tent,
  box: Package,
}

export function iconeCategorie(categorie: Pick<Categorie, 'icone'>): LucideIcon {
  return (categorie.icone && iconesParNom[categorie.icone]) || Package
}
