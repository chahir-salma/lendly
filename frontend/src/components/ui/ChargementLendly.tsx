import { cx } from './classes'

interface ChargementLendlyProps {
  libelle?: string
  className?: string
}

/**
 * Indicateur de chargement aux couleurs de Lendly : l'anneau du logo tourne
 * autour de son point corail, avec un court texte. Annonce le chargement aux
 * lecteurs d'ecran.
 */
export function ChargementLendly({ libelle = 'Chargement…', className }: ChargementLendlyProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cx('flex animate-fade-in flex-col items-center justify-center gap-4 py-20 text-center', className)}
    >
      <span className="relative inline-flex h-16 w-16 items-center justify-center">
        {/* Halo doux qui respire derriere l'anneau. */}
        <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-primary-light opacity-60" />
        <svg viewBox="0 0 200 200" className="relative h-14 w-14" aria-hidden="true">
          <circle cx="100" cy="100" r="68" fill="none" stroke="var(--color-primary-light)" strokeWidth="22" />
          <g className="origin-center animate-spin [animation-duration:1.1s]">
            <path
              d="M 100 32 A 68 68 0 0 1 168 100"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <circle cx="168" cy="100" r="13" fill="var(--color-accent)" />
          </g>
        </svg>
      </span>
      <p className="text-sm font-semibold text-text-muted">{libelle}</p>
    </div>
  )
}
