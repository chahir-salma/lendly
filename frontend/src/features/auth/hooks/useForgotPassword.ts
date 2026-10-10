import { useMutation } from '@tanstack/react-query'
import { demanderReinitialisationMotDePasse } from '../../../api/authApi'

export function useForgotPassword() {
  return useMutation({
    mutationFn: demanderReinitialisationMotDePasse,
  })
}
