import { useMutation, useQueryClient } from '@tanstack/react-query'
import { mettreAJourProfil } from '../../../api/profilApi'
import { CLE_PROFIL } from '../../../context/auth-context'

export function useUpdateProfil() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: mettreAJourProfil,
    onSuccess: (utilisateur) => {
      queryClient.setQueryData(CLE_PROFIL, utilisateur)
    },
  })
}
