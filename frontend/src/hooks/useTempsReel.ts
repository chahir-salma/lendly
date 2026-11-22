import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useSyncExternalStore } from 'react'
import { CLE_CONVERSATIONS, CLE_MESSAGES_NON_LUS, cleMessages } from '../features/messagerie/hooks/cles'
import { CLE_NOTIFICATIONS } from '../features/notifications/hooks/useNotifications'
import { deconnecterEcho, etatConnexion, obtenirEcho, suivreConnexion } from '../lib/echo'

interface EvenementConversation {
  id_conversation: number
}

/**
 * Abonne l'utilisateur connecte a son canal prive : nouveaux messages,
 * messages lus et notifications mettent a jour le cache sans recharger.
 */
export function useTempsReel(idUtilisateur: number | null) {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (idUtilisateur === null) {
      deconnecterEcho()
      return
    }

    const echo = obtenirEcho()
    if (!echo) {
      return
    }

    const canal = `utilisateur.${idUtilisateur}`
    const rafraichirConversation = ({ id_conversation }: EvenementConversation) => {
      queryClient.invalidateQueries({ queryKey: cleMessages(id_conversation) })
      queryClient.invalidateQueries({ queryKey: CLE_CONVERSATIONS })
      queryClient.invalidateQueries({ queryKey: CLE_MESSAGES_NON_LUS })
    }

    echo
      .private(canal)
      .listen('.message.envoye', rafraichirConversation)
      .listen('.messages.lus', rafraichirConversation)
      .listen('.notification.creee', () => queryClient.invalidateQueries({ queryKey: CLE_NOTIFICATIONS }))

    return () => echo.leave(canal)
  }, [idUtilisateur, queryClient])
}

/** Vrai quand la connexion temps reel est etablie (sinon : rafraichissement periodique). */
export function useTempsReelConnecte(): boolean {
  return useSyncExternalStore(suivreConnexion, () => etatConnexion() === 'connected')
}
