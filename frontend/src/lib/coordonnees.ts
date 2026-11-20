/**
 * Coordonnees et liens publics de Lendly, regroupes ici pour etre
 * remplaces en un seul endroit.
 * TODO: remplacer les placeholders [TÉLÉPHONE], [WHATSAPP], [EMAIL] et les
 * URLs "#" des reseaux sociaux par les vraies valeurs.
 * Le numero WhatsApp s'ecrit au format international, ex. "+212 6 12 34 56 78".
 */
export const TELEPHONE_CONTACT = '[TÉLÉPHONE]'
export const WHATSAPP_CONTACT = '[WHATSAPP]'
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

/**
 * Lien wa.me qui ouvre une conversation WhatsApp avec un message
 * pre-rempli. Renvoie null tant que le numero n'est pas renseigne.
 */
export function lienWhatsapp(message?: string): string | null {
  const chiffres = WHATSAPP_CONTACT.replace(/\D/g, '')

  if (!chiffres) {
    return null
  }

  return `https://wa.me/${chiffres}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}
