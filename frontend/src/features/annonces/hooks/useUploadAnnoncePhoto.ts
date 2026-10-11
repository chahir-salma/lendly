import { useMutation } from '@tanstack/react-query'
import { uploaderPhotoAnnonce } from '../../../api/annonceApi'

export function useUploadAnnoncePhoto(idAnnonce: number) {
  return useMutation({
    mutationFn: (fichier: File) => uploaderPhotoAnnonce(idAnnonce, fichier),
  })
}
