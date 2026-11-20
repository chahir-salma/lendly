import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { demanderReservation, obtenirMesReservations } from '../../../api/reservationApi'
import type { DemanderReservationPayload } from '../../../types/reservation'

export const CLE_MES_RESERVATIONS = ['mes-reservations'] as const

export function useMesReservations() {
  return useQuery({ queryKey: CLE_MES_RESERVATIONS, queryFn: obtenirMesReservations })
}

export function useDemanderReservation(idAnnonce: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: DemanderReservationPayload) => demanderReservation(idAnnonce, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLE_MES_RESERVATIONS })
    },
  })
}
