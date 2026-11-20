import { api } from '../lib/axios'
import type { ReponseDonnees } from '../types/api'
import type {
  AjouterDisponibilitePayload,
  CalendrierAnnonce,
  Disponibilite,
  PeriodeReservee,
} from '../types/disponibilite'

export async function obtenirCalendrier(idAnnonce: number): Promise<CalendrierAnnonce> {
  const { data } = await api.get<ReponseDonnees<Disponibilite[]> & { reservees: PeriodeReservee[] }>(
    `/api/v1/annonces/${idAnnonce}/disponibilites`,
  )

  return { disponibilites: data.data, reservees: data.reservees }
}

export async function ajouterDisponibilite(
  idAnnonce: number,
  payload: AjouterDisponibilitePayload,
): Promise<Disponibilite> {
  const { data } = await api.post<ReponseDonnees<Disponibilite>>(
    `/api/v1/annonces/${idAnnonce}/disponibilites`,
    payload,
  )

  return data.data
}

export async function supprimerDisponibilite(idAnnonce: number, idDisponibilite: number): Promise<void> {
  await api.delete(`/api/v1/annonces/${idAnnonce}/disponibilites/${idDisponibilite}`)
}
