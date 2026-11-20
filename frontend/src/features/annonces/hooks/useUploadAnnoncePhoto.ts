import { useMutation, useQueryClient } from '@tanstack/react-query'
import { uploaderPhotoAnnonce } from '../../../api/annonceApi'
import { CLE_MES_ANNONCES } from './useMesAnnonces'

export function useUploadAnnoncePhoto(idAnnonce: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (fichier: File) => uploaderPhotoAnnonce(idAnnonce, fichier),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annonce', idAnnonce] })
      queryClient.invalidateQueries({ queryKey: CLE_MES_ANNONCES })
    },
  })
}
