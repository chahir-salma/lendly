import { api } from '../lib/axios'
import type { ReponseDonnees, ReponsePaginee } from '../types/api'
import type {
  Annonce,
  CreerAnnoncePayload,
  ModifierAnnoncePayload,
  Photo,
  RechercheAnnoncesPayload,
} from '../types/annonce'

export async function rechercherAnnonces(filtres: RechercheAnnoncesPayload = {}): Promise<ReponsePaginee<Annonce>> {
  const { data } = await api.get<ReponsePaginee<Annonce>>('/api/v1/annonces', { params: filtres })

  return data
}

export async function obtenirAnnonce(id: number): Promise<Annonce> {
  const { data } = await api.get<ReponseDonnees<Annonce>>(`/api/v1/annonces/${id}`)

  return data.data
}

export async function obtenirMesAnnonces(): Promise<Annonce[]> {
  const { data } = await api.get<ReponseDonnees<Annonce[]>>('/api/v1/mes-annonces')

  return data.data
}

export async function creerAnnonce(payload: CreerAnnoncePayload): Promise<Annonce> {
  const { data } = await api.post<ReponseDonnees<Annonce>>('/api/v1/annonces', payload)

  return data.data
}

export async function modifierAnnonce(id: number, payload: ModifierAnnoncePayload): Promise<Annonce> {
  const { data } = await api.put<ReponseDonnees<Annonce>>(`/api/v1/annonces/${id}`, payload)

  return data.data
}

export async function supprimerAnnonce(id: number): Promise<void> {
  await api.delete(`/api/v1/annonces/${id}`)
}

export async function uploaderPhotoAnnonce(idAnnonce: number, fichier: File): Promise<Photo> {
  const formData = new FormData()
  formData.append('photo', fichier)

  const { data } = await api.post<ReponseDonnees<Photo>>(`/api/v1/annonces/${idAnnonce}/photos`, formData)

  return data.data
}

export async function supprimerPhotoAnnonce(idAnnonce: number, idPhoto: number): Promise<void> {
  await api.delete(`/api/v1/annonces/${idAnnonce}/photos/${idPhoto}`)
}

export async function definirPhotoPrincipale(idAnnonce: number, idPhoto: number): Promise<Photo> {
  const { data } = await api.post<ReponseDonnees<Photo>>(`/api/v1/annonces/${idAnnonce}/photos/${idPhoto}/principale`)

  return data.data
}

export interface SuggestionsAnnonce {
  proprietaire: Annonce[]
  similaires: Annonce[]
}

export async function obtenirSuggestions(idAnnonce: number): Promise<SuggestionsAnnonce> {
  const { data } = await api.get<SuggestionsAnnonce>(`/api/v1/annonces/${idAnnonce}/suggestions`)

  return data
}
