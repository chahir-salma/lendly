import { useMutation, useQueryClient } from '@tanstack/react-query'
import { definirPhotoPrincipale, supprimerPhotoAnnonce } from '../../../api/annonceApi'
import { CLE_MES_ANNONCES } from './useMesAnnonces'

/** Suppression d'une photo et choix de la photo principale. */
export function useGererPhotos(idAnnonce: number) {
  const queryClient = useQueryClient()
  const rafraichir = () => {
    queryClient.invalidateQueries({ queryKey: ['annonce', idAnnonce] })
    queryClient.invalidateQueries({ queryKey: CLE_MES_ANNONCES })
  }

  const supprimer = useMutation({
    mutationFn: (idPhoto: number) => supprimerPhotoAnnonce(idAnnonce, idPhoto),
    onSuccess: rafraichir,
  })

  const definirPrincipale = useMutation({
    mutationFn: (idPhoto: number) => definirPhotoPrincipale(idAnnonce, idPhoto),
    onSuccess: rafraichir,
  })

  return { supprimer, definirPrincipale }
}
