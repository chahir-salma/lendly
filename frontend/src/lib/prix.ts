import type { Annonce } from '../types/annonce'

const formatPrix = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })

/** Montant en dirhams : "45 DH", "12,50 DH". */
export function formaterMontant(montant: number | string): string {
  return `${formatPrix.format(Number(montant))} DH`
}

/** Prix d'une annonce : "20 DH / jour". */
export function formaterPrix(annonce: Pick<Annonce, 'prix_par_jour'>): string {
  return `${formaterMontant(annonce.prix_par_jour)} / jour`
}
