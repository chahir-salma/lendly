import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  demarrerConversation,
  envoyerMessage,
  marquerMessagesLus,
  obtenirConversation,
  obtenirConversationPourAnnonce,
  obtenirConversations,
  obtenirMessages,
  obtenirNombreMessagesNonLus,
} from '../../../api/messagerieApi'
import { useTempsReelConnecte } from '../../../hooks/useTempsReel'
import { CLE_CONVERSATIONS, CLE_MESSAGES_NON_LUS, cleConversation, cleMessages } from './cles'

/**
 * Sans connexion temps reel, les donnees sont rafraichies periodiquement
 * (en temps reel, les evenements invalident le cache).
 */
function intervalleSecours(connecte: boolean, secondes: number): number | false {
  return connecte ? false : secondes * 1000
}

export function useConversations() {
  const connecte = useTempsReelConnecte()

  return useQuery({
    queryKey: CLE_CONVERSATIONS,
    queryFn: obtenirConversations,
    refetchInterval: intervalleSecours(connecte, 30),
  })
}

export function useConversation(idConversation: number | null) {
  return useQuery({
    queryKey: cleConversation(idConversation ?? 0),
    queryFn: () => obtenirConversation(idConversation as number),
    enabled: idConversation !== null,
  })
}

/** Messages par pages, du plus recent au plus ancien (curseur = id du plus ancien charge). */
export function useMessages(idConversation: number | null) {
  const connecte = useTempsReelConnecte()

  return useInfiniteQuery({
    queryKey: cleMessages(idConversation ?? 0),
    queryFn: ({ pageParam }) => obtenirMessages(idConversation as number, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (page) => (page.plusAnciens ? page.messages[page.messages.length - 1]?.id : undefined),
    enabled: idConversation !== null,
    refetchInterval: intervalleSecours(connecte, 15),
  })
}

/** Badge des messages non lus (barre de navigation). */
export function useNombreMessagesNonLus(actif: boolean) {
  const connecte = useTempsReelConnecte()

  return useQuery({
    queryKey: CLE_MESSAGES_NON_LUS,
    queryFn: obtenirNombreMessagesNonLus,
    enabled: actif,
    refetchInterval: intervalleSecours(connecte, 60),
  })
}

export function useEnvoyerMessage(idConversation: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contenu: string) => envoyerMessage(idConversation, contenu),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cleMessages(idConversation) })
      queryClient.invalidateQueries({ queryKey: CLE_CONVERSATIONS })
    },
  })
}

export function useMarquerLus(idConversation: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => marquerMessagesLus(idConversation),
    onSuccess: (nonLus) => {
      queryClient.setQueryData(CLE_MESSAGES_NON_LUS, nonLus)
      queryClient.invalidateQueries({ queryKey: CLE_CONVERSATIONS })
    },
  })
}

export function useConversationPourAnnonce(idAnnonce: number) {
  return useQuery({
    queryKey: ['conversation-annonce', idAnnonce],
    queryFn: () => obtenirConversationPourAnnonce(idAnnonce),
    enabled: idAnnonce > 0,
  })
}

export function useDemarrerConversation(idAnnonce: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contenu: string) => demarrerConversation(idAnnonce, contenu),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLE_CONVERSATIONS })
      queryClient.invalidateQueries({ queryKey: ['conversation-annonce', idAnnonce] })
    },
  })
}
