import { ImagePlus, Star, Trash2 } from 'lucide-react'
import type { ChangeEvent } from 'react'
import { FormError } from '../../../components/FormError'
import { extraireMessageErreur } from '../../../lib/erreurs'
import type { Photo } from '../../../types/annonce'
import { useGererPhotos } from '../hooks/useGererPhotos'
import { useUploadAnnoncePhoto } from '../hooks/useUploadAnnoncePhoto'

interface GestionPhotosProps {
  idAnnonce: number
  photos: Photo[]
}

/** Ajout, suppression et choix de la photo principale d'une annonce. */
export function GestionPhotos({ idAnnonce, photos }: GestionPhotosProps) {
  const ajout = useUploadAnnoncePhoto(idAnnonce)
  const { supprimer, definirPrincipale } = useGererPhotos(idAnnonce)

  const triees = [...photos].sort((a, b) => Number(b.est_principale) - Number(a.est_principale) || a.ordre - b.ordre)
  const erreur = ajout.error ?? supprimer.error ?? definirPrincipale.error
  const occupe = ajout.isPending || supprimer.isPending || definirPrincipale.isPending

  const onAjouter = (evenement: ChangeEvent<HTMLInputElement>) => {
    const fichier = evenement.target.files?.[0]
    if (fichier) {
      ajout.mutate(fichier)
    }
    evenement.target.value = ''
  }

  const onSupprimer = (photo: Photo) => {
    if (window.confirm('Supprimer cette photo ?')) {
      supprimer.mutate(photo.id)
    }
  }

  return (
    <div>
      <FormError message={erreur ? extraireMessageErreur(erreur) : null} />

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {triees.map((photo) => (
          <li key={photo.id} className="group relative overflow-hidden rounded-2xl bg-surface">
            <img src={photo.url_miniature} alt="" className="aspect-[4/3] w-full object-cover" />
            {photo.est_principale && (
              <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-navy px-2.5 py-1 text-xs font-bold text-white">
                <Star size={12} className="fill-accent text-accent" aria-hidden="true" />
                Principale
              </span>
            )}
            <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5">
              {!photo.est_principale && (
                <button
                  type="button"
                  disabled={occupe}
                  onClick={() => definirPrincipale.mutate(photo.id)}
                  className="inline-flex min-h-9 items-center gap-1 rounded-full bg-bg/95 px-3 text-xs font-bold text-ink shadow-soft transition hover:bg-bg disabled:opacity-60"
                >
                  <Star size={13} aria-hidden="true" />
                  Principale
                </button>
              )}
              <button
                type="button"
                disabled={occupe}
                onClick={() => onSupprimer(photo)}
                aria-label="Supprimer la photo"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-bg/95 text-error shadow-soft transition hover:bg-bg disabled:opacity-60"
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}

        <li>
          <label
            className={`flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border text-center text-sm font-semibold text-text-muted transition hover:border-primary hover:bg-primary-light hover:text-primary ${
              ajout.isPending ? 'pointer-events-none opacity-60' : ''
            }`}
          >
            <ImagePlus size={26} aria-hidden="true" />
            {ajout.isPending ? 'Envoi…' : 'Ajouter une photo'}
            <input type="file" accept="image/*" className="sr-only" onChange={onAjouter} disabled={ajout.isPending} />
          </label>
        </li>
      </ul>
      <p className="mt-3 text-xs text-text-muted">
        Formats image, 2 Mo maximum par photo. La photo principale s’affiche en premier.
      </p>
    </div>
  )
}
