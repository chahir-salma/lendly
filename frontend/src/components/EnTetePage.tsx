import type { ReactNode } from 'react'
import { CONTENEUR } from '../lib/miseEnPage'

interface EnTetePageProps {
  surtitre: string
  titre: ReactNode
  description?: ReactNode
}

/** Bandeau navy en haut des pages de contenu (Comment ca marche, Notre histoire, Contact). */
export function EnTetePage({ surtitre, titre, description }: EnTetePageProps) {
  return (
    <header className="relative isolate overflow-hidden bg-navy">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage: [
            'radial-gradient(50% 80% at 90% 0%, color-mix(in srgb, var(--color-accent) 28%, transparent), transparent 70%)',
            'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
          ].join(','),
          backgroundSize: 'auto, 22px 22px',
        }}
      />
      <div className={`${CONTENEUR} py-16 sm:py-20`}>
        <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold tracking-[0.14em] text-white/80 uppercase">
          <span aria-hidden="true" className="h-px w-6 bg-accent" />
          {surtitre}
        </p>
        <h1 className="max-w-3xl text-4xl leading-tight font-bold text-white sm:text-5xl lg:text-6xl">{titre}</h1>
        {description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{description}</p>}
      </div>
    </header>
  )
}
