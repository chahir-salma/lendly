import type { Utilisateur } from '../types/utilisateur'

/**
 * Destination du bouton "Reserver" d'une carte d'annonce.
 * - Non connecte : connexion, puis retour sur l'annonce.
 * - Connecte : page de detail, calendrier ouvert (#reserver). La page de
 *   detail explique quoi faire si l'identite n'est pas encore verifiee.
 *   TODO : rediriger vers la page de verification d'identite (non verifie)
 *   ou de suivi (en attente) quand elles existeront.
 */
export function lienReserver(idAnnonce: number, utilisateur: Utilisateur | null | undefined): string {
  const pageAnnonce = `/annonces/${idAnnonce}#reserver`

  return utilisateur ? pageAnnonce : `/connexion?redirection=${encodeURIComponent(pageAnnonce)}`
}

/** N'accepte qu'un chemin interne (evite les redirections vers un autre site). */
export function redirectionSure(redirection: string | null): string | null {
  return redirection && redirection.startsWith('/') && !redirection.startsWith('//') ? redirection : null
}
