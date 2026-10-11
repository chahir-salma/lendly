import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supprimerAnnonce } from '../../../api/annonceApi'
import { CLE_MES_ANNONCES } from './useMesAnnonces'

export function useDeleteAnnonce() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: supprimerAnnonce,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLE_MES_ANNONCES })
    },
  })
}
