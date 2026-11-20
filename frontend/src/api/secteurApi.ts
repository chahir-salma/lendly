import { api } from '../lib/axios'
import type { ReponseDonnees } from '../types/api'
import type { SecteurActivite } from '../types/secteur'

export async function obtenirSecteurs(): Promise<SecteurActivite[]> {
  const { data } = await api.get<ReponseDonnees<SecteurActivite[]>>('/api/v1/secteurs')

  return data.data
}
