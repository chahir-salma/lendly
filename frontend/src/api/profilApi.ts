import { api } from '../lib/axios'
import type { ChangerMotDePassePayload, MiseAJourProfilPayload } from '../types/profil'
import type { ReponseDonnees } from '../types/api'
import type { Utilisateur } from '../types/utilisateur'

export async function obtenirProfil(): Promise<Utilisateur> {
  const { data } = await api.get<ReponseDonnees<Utilisateur>>('/api/v1/profil')

  return data.data
}

export async function mettreAJourProfil(payload: MiseAJourProfilPayload): Promise<Utilisateur> {
  const { data } = await api.put<ReponseDonnees<Utilisateur>>('/api/v1/profil', payload)

  return data.data
}

export async function changerMotDePasse(payload: ChangerMotDePassePayload): Promise<void> {
  await api.post('/api/v1/profil/mot-de-passe', payload)
}

export async function uploaderPhoto(fichier: File): Promise<Utilisateur> {
  const formData = new FormData()
  formData.append('photo', fichier)

  const { data } = await api.post<ReponseDonnees<Utilisateur>>('/api/v1/profil/photo', formData)

  return data.data
}
