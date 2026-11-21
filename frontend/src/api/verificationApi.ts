import { api, obtenirCookieCsrf } from '../lib/axios'
import type { ReponseDonnees } from '../types/api'
import type { EtatVerification, PieceKyc } from '../types/verification'

export async function obtenirVerification(): Promise<EtatVerification> {
  const { data } = await api.get<ReponseDonnees<EtatVerification>>('/api/v1/verification')

  return data.data
}

export async function deposerDossier(fichiers: Partial<Record<PieceKyc, File>>): Promise<EtatVerification> {
  await obtenirCookieCsrf()
  const formulaire = new FormData()

  for (const [piece, fichier] of Object.entries(fichiers)) {
    if (fichier) formulaire.append(piece, fichier)
  }

  const { data } = await api.post<ReponseDonnees<EtatVerification>>('/api/v1/verification', formulaire)

  return data.data
}
