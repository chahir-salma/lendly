import type { ReactNode } from 'react'
import { CONTENEUR } from '../lib/miseEnPage'

interface EnTetePageProps {
  surtitre: string
  titre: ReactNode
  description?: ReactNode
  /** Contenu affiche a droite sur grand ecran (raccourcis, visuel...). */
  aside?: ReactNode
  /** Contenu sous la description (boutons, barre de recherche...). */
  children?: ReactNode
  /** Bandeau moins haut (page des annonces). */
  compact?: boolean
}

/** Bandeau navy en haut des pages (Comment ca marche, Notre histoire, Contact, Annonces). */
export function EnTetePage({ surtitre, titre, description, aside, children, compact = false }: EnTetePageProps) {
  return (
    <header className="relative isolate overflow-hidden bg-navy">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage: [
            'radial-gradient(50% 80% at 90% 0%, color-mix(in srgb, var(--color-accent) 28%, transparent), transparent 70%)',
            'radial-gradient(40% 60% at 0% 100%, rgba(143, 179, 219, 0.16), transparent 70%)',
            'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
          ].join(','),
          backgroundSize: 'auto, auto, 22px 22px',
        }}
      />
      <div
        className={`${CONTENEUR} ${compact ? 'py-8 sm:py-10' : 'py-14 sm:py-20'} ${aside ? 'grid items-center gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16' : ''}`}
      >
        <div>
          <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold tracking-[0.14em] text-white/80 uppercase">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            {surtitre}
          </p>
          <h1
            className={`max-w-3xl leading-[1.08] font-bold tracking-tight text-white ${compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl lg:text-6xl'}`}
          >
            {titre}
          </h1>
          {description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{description}</p>}
          {children}
        </div>
        {aside && <div>{aside}</div>}
      </div>
    </header>
  )
}
