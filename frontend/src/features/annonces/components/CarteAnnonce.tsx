import { ImageOff, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formaterPrix } from '../../../lib/prix'
import type { Annonce } from '../../../types/annonce'

interface CarteAnnonceProps {
  annonce: Annonce
  /** Masque la categorie (inutile dans une rangee deja titree par categorie). */
  sansCategorie?: boolean
  className?: string
}

/** Carte d'annonce (grille de recherche et rangees de l'accueil). */
export function CarteAnnonce({ annonce, sansCategorie = false, className = '' }: CarteAnnonceProps) {
  const photo = annonce.photos.find((p) => p.est_principale) ?? annonce.photos[0]

  return (
    <Link to={`/annonces/${annonce.id}`} className={`group block text-text no-underline ${className}`.trim()}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
        {photo ? (
          <img
            src={photo.url_miniature}
            srcSet={`${photo.url_miniature} 480w, ${photo.url_moyenne} 1200w`}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            alt={annonce.titre}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-text-muted">
            <ImageOff size={32} strokeWidth={1.5} aria-hidden="true" />
            <span className="sr-only">Pas de photo</span>
          </div>
        )}
      </div>

      <div className="mt-3 px-0.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 font-sans text-base font-bold tracking-normal text-ink">{annonce.titre}</h3>
        </div>
        <p className="mt-1 flex items-center gap-1 text-sm text-text-muted">
          <MapPin size={14} className="shrink-0" aria-hidden="true" />
          <span className="truncate">
            {annonce.ville ?? 'Ville non précisée'}
            {annonce.distance_km !== null && ` · à ${annonce.distance_km.toFixed(1)} km`}
          </span>
        </p>
        {!sansCategorie && <p className="mt-0.5 text-sm text-text-muted">{annonce.categorie.nom}</p>}
        <p className="mt-2 text-base text-ink">
          <span className="font-bold">{formaterPrix(annonce)}</span>
        </p>
      </div>
    </Link>
  )
}
