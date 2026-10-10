import { useMutation, useQueryClient } from '@tanstack/react-query'
import { uploaderPhoto } from '../../../api/profilApi'
import { CLE_PROFIL } from '../../../context/auth-context'

export function useUploadPhoto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: uploaderPhoto,
    onSuccess: (utilisateur) => {
      queryClient.setQueryData(CLE_PROFIL, utilisateur)
    },
  })
}
