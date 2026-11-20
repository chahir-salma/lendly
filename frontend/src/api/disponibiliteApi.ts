import { api } from '../lib/axios'
import type { ReponseDonnees } from '../types/api'
import type { AjouterDisponibilitePayload, Disponibilite } from '../types/disponibilite'

export async function obtenirDisponibilites(idAnnonce: number): Promise<Disponibilite[]> {
  const { data } = await api.get<ReponseDonnees<Disponibilite[]>>(`/api/v1/annonces/${idAnnonce}/disponibilites`)

  return data.data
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
