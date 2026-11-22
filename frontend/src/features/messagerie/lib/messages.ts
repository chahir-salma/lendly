import type { Message } from '../../../types/messagerie'

/** Longueur maximale d'un message (identique a la validation du serveur). */
export const LONGUEUR_MAX_MESSAGE = 2000

const formatHeure = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' })
const formatJour = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
const formatCourt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })

export function formaterHeure(horodatage: string): string {
  return formatHeure.format(new Date(horodatage))
}

function memeJour(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** "Aujourd'hui", "Hier" ou "mardi 24 novembre" (separateurs du fil). */
export function libelleJour(horodatage: string, maintenant = new Date()): string {
  const date = new Date(horodatage)
  const hier = new Date(maintenant)
  hier.setDate(hier.getDate() - 1)

  if (memeJour(date, maintenant)) return 'Aujourd’hui'
  if (memeJour(date, hier)) return 'Hier'

  return formatJour.format(date)
}

/** Heure si c'est aujourd'hui, sinon "24 nov." (liste des conversations). */
export function horodatageCourt(horodatage: string, maintenant = new Date()): string {
  const date = new Date(horodatage)

  return memeJour(date, maintenant) ? formatHeure.format(date) : formatCourt.format(date)
}

export interface GroupeJour {
  jour: string
  messages: Message[]
}

/** Messages (du plus ancien au plus recent) regroupes par jour. */
export function grouperParJour(messages: Message[]): GroupeJour[] {
  const groupes: GroupeJour[] = []

  for (const message of messages) {
    const jour = libelleJour(message.date_envoi)
    const dernier = groupes[groupes.length - 1]
    if (dernier && dernier.jour === jour) {
      dernier.messages.push(message)
    } else {
      groupes.push({ jour, messages: [message] })
    }
  }

  return groupes
}

/** Decoupe un texte en morceaux texte / lien (liens https uniquement). */
export function decouperLiens(texte: string): { texte: string; lien: boolean }[] {
  return texte
    .split(/(https:\/\/[^\s]+)/g)
    .filter(Boolean)
    .map((morceau) => ({ texte: morceau, lien: morceau.startsWith('https://') }))
}
