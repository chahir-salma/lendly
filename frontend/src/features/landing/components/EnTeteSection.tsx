import type { ReactNode } from 'react'

interface EnTeteSectionProps {
  surtitre: string
  titre: ReactNode
  description?: ReactNode
  id?: string
  centre?: boolean
  /** Sur fond navy : textes en blanc. */
  sombre?: boolean
  className?: string
}

/** Surtitre corail + titre Baloo 2 + chapo, commun a toutes les sections de l'accueil. */
export function EnTeteSection({
  surtitre,
  titre,
  description,
  id,
  centre = false,
  sombre = false,
  className = '',
}: EnTeteSectionProps) {
  return (
    <div className={`${centre ? 'mx-auto text-center' : ''} max-w-2xl ${className}`.trim()}>
      <p
        className={`mb-3 inline-flex items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase ${sombre ? 'text-white/80' : 'text-primary'}`}
      >
        <span aria-hidden="true" className="h-px w-6 bg-accent" />
        {surtitre}
      </p>
      <h2
        id={id}
        className={`text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl ${sombre ? 'text-white' : ''}`}
      >
        {titre}
      </h2>
      {description && (
        <p className={`mt-4 text-lg leading-relaxed ${sombre ? 'text-white/75' : 'text-text-muted'}`}>
          {description}
        </p>
      )}
    </div>
  )
}
