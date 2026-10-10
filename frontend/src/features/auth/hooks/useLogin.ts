import { useMutation, useQueryClient } from '@tanstack/react-query'
import { connecter } from '../../../api/authApi'
import { CLE_PROFIL } from '../../../context/auth-context'
import type { Utilisateur } from '../../../types/utilisateur'

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: connecter,
    onSuccess: (utilisateur: Utilisateur) => {
      queryClient.setQueryData(CLE_PROFIL, utilisateur)
    },
  })
}
