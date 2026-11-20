import type { TypeOffre } from './annonce'

export type StatutReservation = 'en_attente' | 'acceptee' | 'refusee' | 'expiree' | 'annulee' | 'en_cours' | 'terminee'

export type Participant = 'emprunteur' | 'proprietaire'

export interface Reservation {
  id: number
  date_debut: string
  date_fin: string
  nombre_jours: number
  prix_total: string
  taux_commission: string
  montant_commission: string
  statut: StatutReservation
  date_creation: string
  /** Limite de reponse du proprietaire (demande en attente uniquement). */
  date_limite_reponse: string | null
  date_reponse: string | null
  date_annulation: string | null
  annulee_par: Participant | null
  annonce?: {
    id: number
    titre: string
    type_offre: TypeOffre
    ville: string | null
    photo: string | null
    proprietaire: { id: number; prenom: string } | null
  }
  emprunteur?: { id: number; prenom: string; nom: string }
}

export interface DemanderReservationPayload {
  date_debut: string
  date_fin: string
}
