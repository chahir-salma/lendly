import { useQuery } from '@tanstack/react-query'
import { obtenirSuggestions } from '../../../api/annonceApi'

export function useSuggestions(idAnnonce: number) {
  return useQuery({
    queryKey: ['suggestions', idAnnonce],
    queryFn: () => obtenirSuggestions(idAnnonce),
  })
}
