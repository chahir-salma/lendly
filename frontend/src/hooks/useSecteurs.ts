import { useQuery } from '@tanstack/react-query'
import { obtenirSecteurs } from '../api/secteurApi'

export function useSecteurs() {
  return useQuery({
    queryKey: ['secteurs'],
    queryFn: obtenirSecteurs,
    staleTime: 10 * 60 * 1000,
  })
}
