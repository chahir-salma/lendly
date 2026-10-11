import { useQuery } from '@tanstack/react-query'
import { rechercherAnnonces } from '../../../api/annonceApi'
import type { RechercheAnnoncesPayload } from '../../../types/annonce'

export function useAnnonces(filtres: RechercheAnnoncesPayload) {
  return useQuery({
    queryKey: ['annonces', filtres],
    queryFn: () => rechercherAnnonces(filtres),
  })
}
