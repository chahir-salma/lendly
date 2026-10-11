import { useMutation, useQueryClient } from '@tanstack/react-query'
import { creerAnnonce } from '../../../api/annonceApi'
import { CLE_MES_ANNONCES } from './useMesAnnonces'

export function useCreateAnnonce() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: creerAnnonce,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLE_MES_ANNONCES })
    },
  })
}
