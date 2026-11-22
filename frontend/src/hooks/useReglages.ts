import { useQuery } from '@tanstack/react-query'
import { obtenirReglages } from '../api/reglageApi'

/** Delais de reponse et d'annulation en vigueur (rarement modifies). */
export function useReglages() {
  return useQuery({ queryKey: ['reglages'], queryFn: obtenirReglages, staleTime: 60 * 60 * 1000 })
}
