import type { TypeCompte } from './utilisateur'

export interface MiseAJourProfilPayload {
  nom?: string
  prenom?: string
  telephone?: string
  ville?: string | null
  type_compte?: TypeCompte
  id_secteur?: number | null
}

export interface ChangerMotDePassePayload {
  mot_de_passe_actuel: string
  mot_de_passe: string
  mot_de_passe_confirmation: string
}
