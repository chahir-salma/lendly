import { useMutation, useQueryClient } from '@tanstack/react-query'
import { inscrire } from '../../../api/authApi'
import { CLE_PROFIL } from '../../../context/auth-context'
import type { Utilisateur } from '../../../types/utilisateur'

export function useRegister() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: inscrire,
    onSuccess: (utilisateur: Utilisateur) => {
      queryClient.setQueryData(CLE_PROFIL, utilisateur)
    },
  })
}
