export type TypeNotification =
  | 'reservation_demandee'
  | 'reservation_acceptee'
  | 'reservation_refusee'
  | 'reservation_expiree'
  | 'reservation_annulee'
  | 'litige_ouvert'
  | 'nouveau_message'
  | 'identite_validee'
  | 'dossier_a_completer'
  | 'annonce_publiee'
  | 'annonce_refusee'
  | 'annonce_retiree'

export interface Notification {
  id: number
  type: TypeNotification
  titre: string
  contenu: string
  /** Page du site vers laquelle renvoie la notification. */
  lien: string | null
  lue: boolean
  date_creation: string
}

export interface ListeNotifications {
  notifications: Notification[]
  nonLues: number
}
