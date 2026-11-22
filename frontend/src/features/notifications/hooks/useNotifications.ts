import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  marquerNotificationLue,
  marquerToutesLues,
  obtenirNombreNonLues,
  obtenirNotifications,
} from '../../../api/notificationApi'

export const CLE_NOTIFICATIONS = ['notifications'] as const
export const CLE_NON_LUES = ['notifications', 'non-lues'] as const

/** Nombre de notifications non lues (badge de la cloche), rafraichi chaque minute. */
export function useNombreNonLues(actif: boolean) {
  return useQuery({
    queryKey: CLE_NON_LUES,
    queryFn: obtenirNombreNonLues,
    enabled: actif,
    refetchInterval: 60_000,
  })
}

/** Dernieres notifications, chargees a l'ouverture de la cloche. */
export function useNotifications(actif: boolean) {
  return useQuery({ queryKey: CLE_NOTIFICATIONS, queryFn: obtenirNotifications, enabled: actif })
}

export function useMarquerNotifications() {
  const queryClient = useQueryClient()
  const rafraichir = () => queryClient.invalidateQueries({ queryKey: CLE_NOTIFICATIONS })

  const marquerLue = useMutation({ mutationFn: marquerNotificationLue, onSettled: rafraichir })
  const toutLire = useMutation({ mutationFn: marquerToutesLues, onSettled: rafraichir })

  return { marquerLue, toutLire }
}
