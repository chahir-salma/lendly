import type { TypeCompte } from './utilisateur'

export interface InscriptionPayload {
  nom: string
  prenom: string
  email: string
  telephone: string
  mot_de_passe: string
  mot_de_passe_confirmation: string
  type_compte: TypeCompte
  id_secteur: number | null
}

export interface ConnexionPayload {
  email: string
  mot_de_passe: string
}

export interface MotDePasseOubliePayload {
  email: string
}

export interface ReinitialiserMotDePassePayload {
  email: string
  token: string
  mot_de_passe: string
  mot_de_passe_confirmation: string
}
