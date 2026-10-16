import type { Annonce } from '../types/annonce'

export function formaterPrix(annonce: Pick<Annonce, 'type_offre' | 'prix_par_jour'>): string {
  if (annonce.type_offre === 'pret') {
    return 'Gratuit'
  }

  const prix = Number(annonce.prix_par_jour)

  return `${prix % 1 === 0 ? prix : prix.toFixed(2)} DH / jour`
}
