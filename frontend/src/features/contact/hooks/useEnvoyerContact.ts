import { useMutation } from '@tanstack/react-query'
import { envoyerMessageContact } from '../../../api/contactApi'

export function useEnvoyerContact() {
  return useMutation({
    mutationFn: envoyerMessageContact,
  })
}
