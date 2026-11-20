export interface Disponibilite {
  id: number
  /** Date ISO (AAAA-MM-JJ). */
  date_debut: string
  /** Date ISO (AAAA-MM-JJ), incluse. */
  date_fin: string
}

/** Periode deja prise par une reservation acceptee ou en cours. */
export interface PeriodeReservee {
  date_debut: string
  date_fin: string
}

/** Calendrier d'une annonce : plages ouvertes et periodes deja prises. */
export interface CalendrierAnnonce {
  disponibilites: Disponibilite[]
  reservees: PeriodeReservee[]
}

export interface AjouterDisponibilitePayload {
  date_debut: string
  date_fin: string
}
