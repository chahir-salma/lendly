import { api } from '../lib/axios'
import type { ReponseDonnees } from '../types/api'
import type { Categorie } from '../types/categorie'

export async function obtenirCategories(): Promise<Categorie[]> {
  const { data } = await api.get<ReponseDonnees<Categorie[]>>('/api/v1/categories')

  return data.data
}
