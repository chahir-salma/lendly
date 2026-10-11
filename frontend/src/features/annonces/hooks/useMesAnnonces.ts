import { useQuery } from '@tanstack/react-query'
import { obtenirMesAnnonces } from '../../../api/annonceApi'

export const CLE_MES_ANNONCES = ['mes-annonces'] as const

export function useMesAnnonces() {
  return useQuery({
    queryKey: CLE_MES_ANNONCES,
    queryFn: obtenirMesAnnonces,
  })
}
