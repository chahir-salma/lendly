import { BadgeCheck, CalendarCheck, ImageOff, MapPin, Pencil, Star } from 'lucide-react'
import { createElement } from 'react'
import { Link } from 'react-router-dom'
import { Badge, classesBouton, cx } from '../../../components/ui'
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

/** Note du proprietaire si elle existe, sinon "Nouveau". */
function NoteProprietaire({ annonce }: { annonce: Annonce }) {
  const nombre = annonce.proprietaire?.nombre_avis ?? 0
  const note = annonce.proprietaire?.note_moyenne

  if (nombre > 0 && note !== null && note !== undefined) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-ink">
        <Star size={14} className="fill-accent text-accent" aria-hidden="true" />
        {note.toLocaleString('fr-FR')}
        <span className="font-medium text-text-muted">({nombre})</span>
        <span className="sr-only">avis sur le propriétaire</span>
      </span>
    )
  }

  return (
    <Badge ton="accent" className="shrink-0">
      Nouveau
    </Badge>
  )
}

/** Carte d'annonce (grille de recherche, rangees de l'accueil, suggestions). */
export function CarteAnnonce({ annonce, avecReservation = false, className }: CarteAnnonceProps) {
  const { utilisateur } = useAuth()
  const photo = annonce.photos.find((p) => p.est_principale) ?? annonce.photos[0]
  const estProprietaire = Boolean(utilisateur && annonce.proprietaire?.id === utilisateur.id)

  return (
    <article
      className={cx(
        'group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-bg shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-card',
        className,
      )}
    >
      <Link to={`/annonces/${annonce.id}`} className="flex flex-1 flex-col text-text no-underline">
        <div className="relative aspect-[4/3] overflow-hidden bg-surface">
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
          {/* Degrade discret : les pastilles restent lisibles sur toute photo. */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-navy/35 to-transparent"
          />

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

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="line-clamp-2 font-sans text-base leading-snug font-bold tracking-normal text-ink">
              {annonce.titre}
            </h3>
            <NoteProprietaire annonce={annonce} />
          </div>
          <p className="mt-1.5 flex items-center gap-1 text-sm text-text-muted">
            <MapPin size={14} className="shrink-0" aria-hidden="true" />
            <span className="truncate">
              {annonce.ville ?? 'Ville non précisée'}
              {annonce.distance_km !== null && ` · à ${annonce.distance_km.toLocaleString('fr-FR')} km`}
            </span>
          </p>
          <p className="mt-auto pt-3">
            <span className="font-display text-2xl leading-none font-bold text-ink">
              {formaterMontant(annonce.prix_par_jour)}
            </span>
            <span className="text-sm font-medium text-text-muted"> / jour</span>
          </p>
        </div>
      </Link>

      {avecReservation && (
        <div className="px-4 pb-4">
          {estProprietaire ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-surface px-4 text-sm font-bold text-text-muted">
                C’est votre annonce
              </span>
              <Link
                to={`/annonces/${annonce.id}/modifier`}
                className={classesBouton({ variante: 'secondary', taille: 'sm' })}
              >
                <Pencil size={15} aria-hidden="true" />
                Modifier
              </Link>
            </div>
          ) : (
            <Link
              to={lienReserver(annonce.id, utilisateur)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-primary text-sm font-bold text-primary no-underline transition hover:border-navy hover:bg-navy hover:text-white"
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
