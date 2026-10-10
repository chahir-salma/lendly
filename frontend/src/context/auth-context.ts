import { createContext } from 'react'
import type { Utilisateur } from '../types/utilisateur'

export const CLE_PROFIL = ['profil'] as const

export interface AuthContextValue {
  utilisateur: Utilisateur | null
  enChargement: boolean
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
