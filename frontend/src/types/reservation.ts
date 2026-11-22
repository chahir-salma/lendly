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
  /** Demande en attente : la commission n'est qu'une estimation (figee a l'acceptation). */
  commission_estimee: boolean
  /** Offre de lancement : aucune commission, le proprietaire recoit 100 %. */
  commission_offerte: boolean
  statut: StatutReservation
  date_creation: string
  /** Limite de reponse du proprietaire (demande en attente uniquement). */
  date_limite_reponse: string | null
  /** Seuil d'annulation (en heures avant le jour de remise a 00:00), fige a la creation. */
  delai_annulation_heures: number
  /** Annulation par l'emprunteur remboursee automatiquement avant cette date. */
  limite_annulation_remboursee: string
  date_reponse: string | null
  date_annulation: string | null
  annulee_par: Participant | null
  /** Annulation apres acceptation ayant ouvert un litige. */
  litige_ouvert: boolean
  /** Annulation par l'emprunteur plus de 24 h avant la remise (remboursement a l'etape 6). */
  remboursement_automatique: boolean
  annonce?: {
    id: number
    titre: string
    ville: string | null
    photo: string | null
    proprietaire: { id: number; prenom: string } | null
  }
  emprunteur?: { id: number; prenom: string; nom: string }
  /** Adresse exacte : presente seulement si la reservation est acceptee ou en cours. */
  adresse_remise?: AdresseRemise
}

export interface AdresseRemise {
  ville: string | null
  quartier: string | null
  adresse: string | null
  latitude: string | null
  longitude: string | null
}

/** Offre de lancement : premieres reservations de chaque proprietaire sans commission. */
export interface OffreLancement {
  quota: number
  utilisees: number
  restantes: number
}

export interface DemandesRecues {
  reservations: Reservation[]
  offreLancement: OffreLancement
}

export type ConsequenceAnnulation = 'gratuite' | 'refus' | 'remboursement' | 'litige'

export interface DemanderReservationPayload {
  date_debut: string
  date_fin: string
}
