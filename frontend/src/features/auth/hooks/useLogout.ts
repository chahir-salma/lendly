import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deconnecter } from '../../../api/authApi'
import { CLE_PROFIL } from '../../../context/auth-context'

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deconnecter,
    onSuccess: () => {
      queryClient.setQueryData(CLE_PROFIL, null)
    },
  })
}
