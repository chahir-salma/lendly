export interface Message {
  id: number
  id_conversation: number
  contenu: string
  date_envoi: string
  lu_le: string | null
  /** Message automatique de la plateforme (ex. adresse de remise a l'acceptation). */
  est_systeme: boolean
  id_expediteur: number
  de_moi: boolean
}

export interface Conversation {
  id: number
  /** Role de l'utilisateur connecte dans l'echange. */
  mon_role: 'emprunteur' | 'proprietaire'
  annonce: { id: number; titre: string; ville: string | null; photo: string | null }
  interlocuteur: { id: number; prenom: string; nom: string; photo_profil: string | null }
  dernier_message?: Message | null
  non_lus: number
  date_creation: string
}

export interface ListeConversations {
  conversations: Conversation[]
  nonLus: number
}

export interface PageMessages {
  messages: Message[]
  /** Vrai s'il reste des messages plus anciens a charger. */
  plusAnciens: boolean
}
