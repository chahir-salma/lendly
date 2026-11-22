import { api } from '../lib/axios'
import type { ReponseDonnees } from '../types/api'
import type { Conversation, ListeConversations, Message, PageMessages } from '../types/messagerie'

export async function obtenirConversations(): Promise<ListeConversations> {
  const { data } = await api.get<ReponseDonnees<Conversation[]> & { non_lus: number }>('/api/v1/conversations')

  return { conversations: data.data, nonLus: data.non_lus }
}

export async function obtenirConversation(idConversation: number): Promise<Conversation> {
  const { data } = await api.get<ReponseDonnees<Conversation>>(`/api/v1/conversations/${idConversation}`)

  return data.data
}

/** Messages du plus recent au plus ancien ; `avant` = id du plus ancien deja charge. */
export async function obtenirMessages(idConversation: number, avant?: number): Promise<PageMessages> {
  const { data } = await api.get<ReponseDonnees<Message[]> & { plus_anciens: boolean }>(
    `/api/v1/conversations/${idConversation}/messages`,
    { params: avant ? { avant } : undefined },
  )

  return { messages: data.data, plusAnciens: data.plus_anciens }
}

export async function envoyerMessage(idConversation: number, contenu: string): Promise<Message> {
  const { data } = await api.post<ReponseDonnees<Message>>(`/api/v1/conversations/${idConversation}/messages`, {
    contenu,
  })

  return data.data
}

/** Premier message depuis une annonce (« Contacter le proprietaire »). */
export async function demarrerConversation(idAnnonce: number, contenu: string): Promise<Message> {
  const { data } = await api.post<ReponseDonnees<Message>>(`/api/v1/annonces/${idAnnonce}/conversations`, { contenu })

  return data.data
}

/** Conversation deja ouverte avec le proprietaire de cette annonce (ou null). */
export async function obtenirConversationPourAnnonce(idAnnonce: number): Promise<{ id: number } | null> {
  const { data } = await api.get<ReponseDonnees<{ id: number } | null>>(`/api/v1/annonces/${idAnnonce}/conversation`)

  return data.data
}

export async function marquerMessagesLus(idConversation: number): Promise<number> {
  const { data } = await api.post<{ non_lus: number }>(`/api/v1/conversations/${idConversation}/lire`)

  return data.non_lus
}

export async function obtenirNombreMessagesNonLus(): Promise<number> {
  const { data } = await api.get<{ non_lus: number }>('/api/v1/messages/non-lus')

  return data.non_lus
}
