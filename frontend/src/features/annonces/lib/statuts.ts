import type { StatutAnnonce } from '../../../types/annonce'

export const libellesStatut: Record<StatutAnnonce, string> = {
  brouillon: 'Brouillon',
  en_moderation: 'En modération',
  publiee: 'Publiée',
  refusee: 'Refusée',
  archivee: 'Archivée',
}
