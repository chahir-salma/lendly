import { useQuery } from '@tanstack/react-query'
import { obtenirAnnonce } from '../../../api/annonceApi'

export function useAnnonce(id: number) {
  return useQuery({
    queryKey: ['annonce', id],
    queryFn: () => obtenirAnnonce(id),
  })
}
