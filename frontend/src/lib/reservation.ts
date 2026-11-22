import type { Utilisateur } from '../types/utilisateur'

/**
 * Destination du bouton "Reserver" (cartes et page de detail) :
 * - non connecte : connexion, puis retour sur l'annonce ;
 * - identite non verifiee ou a completer : page de verification ;
 * - dossier en attente : page de suivi du dossier (meme page, autre etat) ;
 * - identite verifiee : page de detail, calendrier ouvert.
 */
export function lienReserver(idAnnonce: number, utilisateur: Utilisateur | null | undefined): string {
  const pageAnnonce = `/annonces/${idAnnonce}#reserver`

  if (!utilisateur) {
    return `/connexion?redirection=${encodeURIComponent(pageAnnonce)}`
  }

  if (utilisateur.statut_kyc !== 'verifie') {
    return `/verification?retour=${encodeURIComponent(pageAnnonce)}`
  }

  return pageAnnonce
}

/**
 * Destination du bouton "Contacter le proprietaire" : meme parcours que
 * "Reserver" (connexion, puis verification d'identite, puis messagerie).
 */
export function lienContacter(idAnnonce: number, utilisateur: Utilisateur | null | undefined): string {
  const pageMessage = `/messages/nouveau?annonce=${idAnnonce}`

  if (!utilisateur) {
    return `/connexion?redirection=${encodeURIComponent(pageMessage)}`
  }

  if (utilisateur.statut_kyc !== 'verifie') {
    return `/verification?retour=${encodeURIComponent(pageMessage)}`
  }

  return pageMessage
}

/** N'accepte qu'un chemin interne (evite les redirections vers un autre site). */
export function redirectionSure(redirection: string | null): string | null {
  return redirection && redirection.startsWith('/') && !redirection.startsWith('//') ? redirection : null
}
