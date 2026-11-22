import { isAxiosError } from 'axios'
import type { ErreurApi } from '../types/api'

export function extraireMessageErreur(erreur: unknown, messageParDefaut = 'Une erreur est survenue.'): string {
  if (isAxiosError<ErreurApi>(erreur)) {
    const donnees = erreur.response?.data
    const premiereErreurChamp = donnees?.errors ? Object.values(donnees.errors)[0]?.[0] : undefined

    return premiereErreurChamp ?? donnees?.message ?? messageParDefaut
  }

  return messageParDefaut
}

/** Vrai si l'API a repondu 404 (ressource absente ou non visible). */
export function estIntrouvable(erreur: unknown): boolean {
  return isAxiosError(erreur) && erreur.response?.status === 404
}
