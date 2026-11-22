import { BadgeCheck, CalendarCheck, ImageOff, MapPin, Pencil } from 'lucide-react'
import { createElement } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { iconeCategorie } from '../../../lib/categories'
import { formaterMontant } from '../../../lib/prix'
import { lienReserver } from '../../../lib/reservation'
import type { Annonce } from '../../../types/annonce'

interface CarteAnnonceProps {
  annonce: Annonce
  /** Affiche le bouton "Reserver" en bas de la carte (page des annonces). */
  avecReservation?: boolean
  className?: string
}

/** Carte d'annonce (grille de recherche, rangees de l'accueil, suggestions). */
export function CarteAnnonce({ annonce, avecReservation = false, className = '' }: CarteAnnonceProps) {
  const { utilisateur } = useAuth()
  const photo = annonce.photos.find((p) => p.est_principale) ?? annonce.photos[0]
  const estProprietaire = Boolean(utilisateur && annonce.proprietaire?.id === utilisateur.id)

  return (
    <article className={`group flex h-full flex-col ${className}`.trim()}>
      <Link to={`/annonces/${annonce.id}`} className="block text-text no-underline">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface transition duration-300 group-hover:shadow-soft-lg">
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

          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-bg/95 px-2.5 py-1 text-xs font-bold text-ink shadow-soft backdrop-blur">
              {createElement(iconeCategorie(annonce.categorie), { size: 13, 'aria-hidden': true })}
              {annonce.categorie.nom}
            </span>
            {annonce.proprietaire?.verifie && (
              <span className="inline-flex items-center gap-1 rounded-full bg-navy/90 px-2.5 py-1 text-xs font-bold text-white shadow-soft backdrop-blur">
                <BadgeCheck size={13} className="text-accent" aria-hidden="true" />
                Vérifié
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 px-0.5">
          <h3 className="line-clamp-1 font-sans text-base font-bold tracking-normal text-ink">{annonce.titre}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-text-muted">
            <MapPin size={14} className="shrink-0" aria-hidden="true" />
            <span className="truncate">
              {annonce.ville ?? 'Ville non précisée'}
              {annonce.distance_km !== null && ` · à ${annonce.distance_km.toFixed(1)} km`}
            </span>
          </p>
          <p className="mt-2 text-text-muted">
            <span className="font-display text-xl font-bold text-ink">{formaterMontant(annonce.prix_par_jour)}</span>
            <span className="text-sm"> / jour</span>
          </p>
        </div>
      </Link>

      {avecReservation && (
        <div className="mt-auto px-0.5 pt-3">
          {estProprietaire ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled
                title="C’est votre annonce"
                className="inline-flex min-h-11 flex-1 cursor-not-allowed items-center justify-center rounded-full bg-surface px-4 text-sm font-bold text-text-muted"
              >
                C’est votre annonce
              </button>
              <Link
                to={`/annonces/${annonce.id}/modifier`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-primary px-4 text-sm font-bold text-primary no-underline transition hover:bg-navy hover:text-white"
              >
                <Pencil size={15} aria-hidden="true" />
                Modifier
              </Link>
            </div>
          ) : (
            <Link
              to={lienReserver(annonce.id, utilisateur)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-cta px-4 text-sm font-bold text-white no-underline transition hover:bg-cta-hover"
            >
              <CalendarCheck size={16} aria-hidden="true" />
              Réserver
            </Link>
          )}
        </div>
      )}
    </article>
  )
}
