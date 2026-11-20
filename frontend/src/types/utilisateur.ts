export type StatutCompte = 'actif' | 'bloque' | 'en_attente'

export type StatutKyc = 'non_verifie' | 'en_attente' | 'verifie' | 'a_completer'

export type TypeCompte = 'particulier' | 'professionnel'

export interface Utilisateur {
  id: number
  nom: string
  prenom: string
  email: string
  telephone: string | null
  ville: string | null
  photo_profil: string | null
  type_compte: TypeCompte
  id_secteur: number | null
  statut_compte: StatutCompte
  statut_kyc: StatutKyc
  date_inscription: string
}
