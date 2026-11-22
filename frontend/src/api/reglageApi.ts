import { api } from '../lib/axios'
import type { ReponseDonnees } from '../types/api'

/** Reglages metier affiches sur le site (table parametre cote serveur). */
export interface Reglages {
  delai_reponse_heures: number
  delai_annulation_heures: number
}

export async function obtenirReglages(): Promise<Reglages> {
  const { data } = await api.get<ReponseDonnees<Reglages>>('/api/v1/reglages')

  return data.data
}
