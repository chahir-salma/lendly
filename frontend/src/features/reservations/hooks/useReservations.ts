import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  accepterReservation,
  annulerReservation,
  demanderReservation,
  obtenirDemandesRecues,
  obtenirMesReservations,
  refuserReservation,
} from '../../../api/reservationApi'
import type { DemanderReservationPayload } from '../../../types/reservation'

export const CLE_MES_RESERVATIONS = ['mes-reservations'] as const
export const CLE_DEMANDES_RECUES = ['demandes-recues'] as const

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

/** Reservations recues par le proprietaire connecte (rafraichies chaque minute). */
export function useDemandesRecues(actif = true) {
  return useQuery({
    queryKey: CLE_DEMANDES_RECUES,
    queryFn: obtenirDemandesRecues,
    enabled: actif,
    refetchInterval: 60_000,
  })
}

/** Accepter ou refuser une demande ; le calendrier de l'annonce est rafraichi. */
export function useRepondreReservation() {
  const queryClient = useQueryClient()
  const rafraichir = () => {
    queryClient.invalidateQueries({ queryKey: CLE_DEMANDES_RECUES })
    queryClient.invalidateQueries({ queryKey: ['disponibilites'] })
  }

  const accepter = useMutation({ mutationFn: accepterReservation, onSettled: rafraichir })
  const refuser = useMutation({ mutationFn: refuserReservation, onSettled: rafraichir })

  return { accepter, refuser }
}

/** Annulation par l'emprunteur ou le proprietaire (regle de gestion 10). */
export function useAnnulerReservation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: annulerReservation,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: CLE_MES_RESERVATIONS })
      queryClient.invalidateQueries({ queryKey: CLE_DEMANDES_RECUES })
      queryClient.invalidateQueries({ queryKey: ['disponibilites'] })
    },
  })
}
