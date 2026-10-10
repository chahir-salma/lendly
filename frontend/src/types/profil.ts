export interface MiseAJourProfilPayload {
  nom?: string
  prenom?: string
  telephone?: string
  ville?: string | null
}

export interface ChangerMotDePassePayload {
  mot_de_passe_actuel: string
  mot_de_passe: string
  mot_de_passe_confirmation: string
}
