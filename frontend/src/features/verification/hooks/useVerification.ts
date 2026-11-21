import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deposerDossier, obtenirVerification } from '../../../api/verificationApi'
import { CLE_PROFIL } from '../../../context/auth-context'

export const CLE_VERIFICATION = ['verification'] as const

export function useVerification() {
  return useQuery({ queryKey: CLE_VERIFICATION, queryFn: obtenirVerification })
}

/** Depot du dossier : le statut de l'utilisateur passe a en_attente. */
export function useDeposerDossier() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deposerDossier,
    onSuccess: (etat) => {
      queryClient.setQueryData(CLE_VERIFICATION, etat)
      queryClient.invalidateQueries({ queryKey: CLE_PROFIL })
    },
  })
}
