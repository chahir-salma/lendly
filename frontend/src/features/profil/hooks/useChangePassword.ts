import { useMutation } from '@tanstack/react-query'
import { changerMotDePasse } from '../../../api/profilApi'

export function useChangePassword() {
  return useMutation({
    mutationFn: changerMotDePasse,
  })
}
