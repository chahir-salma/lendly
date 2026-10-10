import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { obtenirProfil } from '../api/profilApi'
import { AuthContext, CLE_PROFIL } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isLoading } = useQuery({
    queryKey: CLE_PROFIL,
    queryFn: obtenirProfil,
    retry: false,
  })

  return (
    <AuthContext.Provider value={{ utilisateur: data ?? null, enChargement: isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}
