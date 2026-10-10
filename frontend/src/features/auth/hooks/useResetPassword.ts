import { useMutation } from '@tanstack/react-query'
import { reinitialiserMotDePasse } from '../../../api/authApi'

export function useResetPassword() {
  return useMutation({
    mutationFn: reinitialiserMotDePasse,
  })
}
