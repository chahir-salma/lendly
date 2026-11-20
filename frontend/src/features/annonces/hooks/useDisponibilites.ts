import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ajouterDisponibilite, obtenirCalendrier, supprimerDisponibilite } from '../../../api/disponibiliteApi'
import type { AjouterDisponibilitePayload } from '../../../types/disponibilite'

export const cleDisponibilites = (idAnnonce: number) => ['disponibilites', idAnnonce] as const

/** Plages ouvertes et periodes deja reservees d'une annonce. */
export function useCalendrier(idAnnonce: number) {
  return useQuery({
    queryKey: cleDisponibilites(idAnnonce),
    queryFn: () => obtenirCalendrier(idAnnonce),
  })
}

export function useGererDisponibilites(idAnnonce: number) {
  const queryClient = useQueryClient()
  const rafraichir = () => queryClient.invalidateQueries({ queryKey: cleDisponibilites(idAnnonce) })

  const ajouter = useMutation({
    mutationFn: (payload: AjouterDisponibilitePayload) => ajouterDisponibilite(idAnnonce, payload),
    onSuccess: rafraichir,
  })

  const supprimer = useMutation({
    mutationFn: (idDisponibilite: number) => supprimerDisponibilite(idAnnonce, idDisponibilite),
    onSuccess: rafraichir,
  })

  return { ajouter, supprimer }
}
