import type { StatutReservation } from '../../../types/reservation'

export const libellesStatutReservation: Record<StatutReservation, string> = {
  en_attente: 'En attente de réponse',
  acceptee: 'Acceptée',
  refusee: 'Refusée',
  expiree: 'Expirée',
  annulee: 'Annulée',
  en_cours: 'En cours',
  terminee: 'Terminée',
}

const classes: Record<StatutReservation, string> = {
  en_attente: 'bg-butter text-butter-ink',
  acceptee: 'bg-mint text-mint-ink',
  refusee: 'bg-error-bg text-error',
  expiree: 'bg-surface text-text-muted',
  annulee: 'bg-surface text-text-muted',
  en_cours: 'bg-sky text-sky-ink',
  terminee: 'bg-primary-light text-primary',
}

export function classeStatutReservation(statut: StatutReservation): string {
  return `inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${classes[statut]}`
}
