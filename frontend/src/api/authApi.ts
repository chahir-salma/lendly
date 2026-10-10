import { api, obtenirCookieCsrf } from '../lib/axios'
import type {
  ConnexionPayload,
  InscriptionPayload,
  MotDePasseOubliePayload,
  ReinitialiserMotDePassePayload,
} from '../types/auth'
import type { ReponseDonnees } from '../types/api'
import type { Utilisateur } from '../types/utilisateur'

export async function inscrire(payload: InscriptionPayload): Promise<Utilisateur> {
  await obtenirCookieCsrf()
  const { data } = await api.post<ReponseDonnees<Utilisateur>>('/api/v1/register', payload)

  return data.data
}

export async function connecter(payload: ConnexionPayload): Promise<Utilisateur> {
  await obtenirCookieCsrf()
  const { data } = await api.post<ReponseDonnees<Utilisateur>>('/api/v1/login', payload)

  return data.data
}

export async function deconnecter(): Promise<void> {
  await api.post('/api/v1/logout')
}

export async function demanderReinitialisationMotDePasse(
  payload: MotDePasseOubliePayload,
): Promise<void> {
  await obtenirCookieCsrf()
  await api.post('/api/v1/forgot-password', payload)
}

export async function reinitialiserMotDePasse(
  payload: ReinitialiserMotDePassePayload,
): Promise<void> {
  await obtenirCookieCsrf()
  await api.post('/api/v1/reset-password', payload)
}
