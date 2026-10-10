import { useQuery } from '@tanstack/react-query'
import { obtenirProfil } from '../../../api/profilApi'
import { CLE_PROFIL } from '../../../context/auth-context'

export function useProfil() {
  return useQuery({
    queryKey: CLE_PROFIL,
    queryFn: obtenirProfil,
  })
}
