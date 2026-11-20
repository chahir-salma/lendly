import { ArrowLeft, CalendarClock, ImageOff, MapPin, ShieldCheck, Tag } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CONTENEUR } from '../../../lib/miseEnPage'
import { formaterPrix } from '../../../lib/prix'
import { useAnnonce } from '../hooks/useAnnonce'

export function DetailAnnonce() {
  const { id } = useParams<{ id: string }>()
  const { data: annonce, isLoading, isError } = useAnnonce(Number(id))
  const [indexPhoto, setIndexPhoto] = useState(0)

  if (isLoading) {
    return (
      <div className={`${CONTENEUR} py-10`} aria-hidden="true">
        <div className="mb-6 h-5 w-40 animate-pulse rounded bg-surface" />
        <div className="aspect-[16/9] animate-pulse rounded-3xl bg-surface" />
      </div>
    )
  }

  if (isError || !annonce) {
    return (
      <div className={`${CONTENEUR} py-20 text-center`}>
        <h1 className="text-3xl font-bold">Annonce introuvable</h1>
        <p className="mt-2 text-text-muted">Elle a peut-être été retirée par son propriétaire.</p>
        <Link
          to="/annonces"
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-navy px-6 font-bold text-white no-underline"
        >
          Voir les annonces
        </Link>
      </div>
    )
  }

  const photos = [...annonce.photos].sort(
    (a, b) => Number(b.est_principale) - Number(a.est_principale) || a.ordre - b.ordre,
  )
  const photoAffichee = photos[indexPhoto] ?? photos[0]
  const estPret = annonce.type_offre === 'pret'

  return (
    <div className={`${CONTENEUR} pt-8 pb-20`}>
      <Link
        to="/annonces"
        className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-muted no-underline hover:text-primary"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Retour aux annonces
      </Link>

      <div className="mb-6">
        <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-text-muted">
          <Tag size={15} aria-hidden="true" />
          {annonce.categorie.nom}
        </p>
        <h1 className="text-3xl leading-tight font-bold sm:text-5xl">{annonce.titre}</h1>
        <p className="mt-3 inline-flex items-center gap-2 text-base font-semibold text-ink">
          <MapPin size={18} className="text-cta" aria-hidden="true" />
          {annonce.ville ?? 'Ville non précisée'}
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px] xl:gap-14">
        <div>
          {/* Galerie */}
          <div className="overflow-hidden rounded-3xl bg-surface">
            {photoAffichee ? (
              <img src={photoAffichee.url_moyenne} alt={annonce.titre} className="aspect-[16/10] w-full object-cover" />
            ) : (
              <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2 text-text-muted">
                <ImageOff size={40} strokeWidth={1.5} aria-hidden="true" />
                Pas de photo
              </div>
            )}
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setIndexPhoto(index)}
                  aria-label={`Photo ${index + 1}`}
                  aria-pressed={index === indexPhoto}
                  className={`shrink-0 overflow-hidden rounded-xl ring-2 transition ${
                    index === indexPhoto ? 'ring-navy' : 'opacity-70 ring-transparent hover:opacity-100'
                  }`}
                >
                  <img src={photo.url_miniature} alt="" className="h-20 w-28 object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Proprietaire */}
          {annonce.proprietaire && (
            <div className="mt-10 flex items-center gap-4 border-y border-border py-6">
              <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy text-lg font-bold text-white">
                {annonce.proprietaire.prenom[0]}
                {annonce.proprietaire.nom[0]}
              </span>
              <div>
                <p className="font-bold text-ink">
                  Proposé par {annonce.proprietaire.prenom} {annonce.proprietaire.nom[0]}.
                </p>
                <p className="text-sm text-text-muted">Membre Lendly</p>
              </div>
            </div>
          )}

          <h2 className="mt-10 mb-3 text-2xl font-bold">Description</h2>
          <p className="max-w-3xl text-lg leading-relaxed whitespace-pre-line text-text">{annonce.description}</p>

          <h2 className="mt-10 mb-3 text-2xl font-bold">Localisation</h2>
          <p className="inline-flex items-center gap-2 rounded-2xl bg-surface px-5 py-4 text-ink">
            <MapPin size={20} className="text-cta" aria-hidden="true" />
            <span className="font-bold">{annonce.ville ?? 'Ville non précisée'}</span>
          </p>
        </div>

        {/* Carte de reservation */}
        <aside className="h-fit rounded-3xl border border-border bg-bg p-7 shadow-soft-lg lg:sticky lg:top-24">
          <p className="text-ink">
            {estPret ? (
              <span className="font-display text-3xl font-bold text-mint-ink">Gratuit</span>
            ) : (
              <span className="font-display text-3xl font-bold">{formaterPrix(annonce)}</span>
            )}
          </p>
          <p className="mt-1 text-sm text-text-muted">
            {estPret ? 'Prêt gratuit entre membres' : 'Prix par jour de location'}
          </p>

          <button
            type="button"
            disabled
            aria-describedby="reservation-bientot"
            className="mt-6 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-cta px-6 text-lg font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CalendarClock size={20} aria-hidden="true" />
            {estPret ? 'Demander à emprunter' : 'Réserver'}
          </button>
          <p id="reservation-bientot" className="mt-3 text-center text-sm text-text-muted">
            La réservation en ligne arrive très bientôt.
          </p>

          <ul className="mt-6 space-y-3 border-t border-border pt-6 text-sm text-text">
            <li className="flex items-start gap-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              Membres à l’identité vérifiée
            </li>
            <li className="flex items-start gap-3">
              <CalendarClock size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              Réponse du propriétaire sous 24 h
            </li>
          </ul>
        </aside>
      </div>
    </div>
  )
}
