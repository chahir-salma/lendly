import type { Participant, Reservation } from '../../../types/reservation'

/** Vrai si la reservation peut encore etre annulee (regle de gestion 10). */
export function annulable(reservation: Reservation): boolean {
  return reservation.statut === 'en_attente' || reservation.statut === 'acceptee'
}

/**
 * Message de confirmation qui annonce la consequence avant d'annuler.
 * Le seuil du remboursement est calcule par le serveur (parametre fige
 * dans la reservation).
 */
export function messageConfirmationAnnulation(reservation: Reservation, auteur: Participant): string {
  if (reservation.statut === 'en_attente') {
    return auteur === 'emprunteur'
      ? 'Annuler votre demande ? Elle n’a pas encore été acceptée : l’annulation est gratuite.'
      : 'Refuser cette demande ? L’emprunteur sera prévenu.'
  }

  if (auteur === 'proprietaire') {
    return 'Annuler une réservation déjà acceptée ouvre un litige, traité par notre équipe. Voulez-vous vraiment annuler ?'
  }

  const delai = `${reservation.delai_annulation_heures} h`

  return Date.now() < new Date(reservation.limite_annulation_remboursee).getTime()
    ? `Annuler cette réservation ? Vous êtes à plus de ${delai} de la remise : vous serez remboursé automatiquement.`
    : `Vous êtes à moins de ${delai} de la remise : l’annulation ne sera pas remboursée automatiquement et un litige sera ouvert, traité par notre équipe. Annuler quand même ?`
}

/** Ligne d'information affichee sur une reservation annulee. */
export function resumeAnnulation(reservation: Reservation, vue: Participant): string | null {
  if (reservation.statut !== 'annulee' || !reservation.annulee_par) return null
  const auteur =
    reservation.annulee_par === vue
      ? 'Annulée par vous'
      : `Annulée par ${vue === 'emprunteur' ? 'le propriétaire' : 'l’emprunteur'}`

  if (reservation.litige_ouvert) return `${auteur} · litige ouvert, notre équipe vous contacte`
  if (reservation.remboursement_automatique) return `${auteur} · remboursement automatique prévu`

  return auteur
}
