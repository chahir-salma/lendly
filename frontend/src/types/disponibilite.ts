export interface Disponibilite {
  id: number
  /** Date ISO (AAAA-MM-JJ). */
  date_debut: string
  /** Date ISO (AAAA-MM-JJ), incluse. */
  date_fin: string
}

export interface AjouterDisponibilitePayload {
  date_debut: string
  date_fin: string
}
