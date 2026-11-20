/**
 * Coordonnees et liens publics de Lendly, regroupes ici pour etre
 * remplaces en un seul endroit.
 * TODO: remplacer les placeholders [TÉLÉPHONE], [EMAIL] et les URLs "#"
 * des reseaux sociaux par les vraies valeurs.
 */
export const TELEPHONE_CONTACT = '[TÉLÉPHONE]'
export const EMAIL_CONTACT = '[EMAIL]'

export const RESEAUX_SOCIAUX = {
  facebook: '#',
  instagram: '#',
  linkedin: '#',
} as const

/** Lien tel: sans espaces ni separateurs, pour les mobiles. */
export function lienTelephone(telephone: string): string {
  return `tel:${telephone.replace(/[^\d+]/g, '')}`
}
