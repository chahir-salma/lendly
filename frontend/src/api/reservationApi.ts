import { api } from '../lib/axios'
import type { ReponseDonnees } from '../types/api'
import type { DemanderReservationPayload, Reservation } from '../types/reservation'

export async function demanderReservation(
  idAnnonce: number,
  payload: DemanderReservationPayload,
): Promise<Reservation> {
  const { data } = await api.post<ReponseDonnees<Reservation>>(`/api/v1/annonces/${idAnnonce}/reservations`, payload)

  return data.data
}

export async function obtenirMesReservations(): Promise<Reservation[]> {
  const { data } = await api.get<ReponseDonnees<Reservation[]>>('/api/v1/mes-reservations')

  return data.data
}

export async function obtenirDemandesRecues(): Promise<Reservation[]> {
  const { data } = await api.get<ReponseDonnees<Reservation[]>>('/api/v1/demandes-recues')

  return data.data
}

export async function accepterReservation(idReservation: number): Promise<Reservation> {
  const { data } = await api.post<ReponseDonnees<Reservation>>(`/api/v1/reservations/${idReservation}/accepter`)

  return data.data
}

export async function refuserReservation(idReservation: number): Promise<Reservation> {
  const { data } = await api.post<ReponseDonnees<Reservation>>(`/api/v1/reservations/${idReservation}/refuser`)

  return data.data
}
