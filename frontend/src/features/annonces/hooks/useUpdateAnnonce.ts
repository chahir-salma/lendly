import { useMutation, useQueryClient } from '@tanstack/react-query'
import { modifierAnnonce } from '../../../api/annonceApi'
import type { ModifierAnnoncePayload } from '../../../types/annonce'
import { CLE_MES_ANNONCES } from './useMesAnnonces'

export function useUpdateAnnonce(idAnnonce: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ModifierAnnoncePayload) => modifierAnnonce(idAnnonce, payload),
    onSuccess: (annonce) => {
      queryClient.setQueryData(['annonce', idAnnonce], annonce)
      queryClient.invalidateQueries({ queryKey: CLE_MES_ANNONCES })
      queryClient.invalidateQueries({ queryKey: ['annonces'] })
    },
  })
}
