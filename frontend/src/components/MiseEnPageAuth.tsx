import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from './Logo'

interface MiseEnPageAuthProps {
  /** Phrase d'accroche du panneau navy. */
  accroche: ReactNode
  /** Points forts listes sous l'accroche. */
  points?: string[]
  children: ReactNode
  /** Largeur maximale de la colonne de contenu. */
  largeur?: 'etroite' | 'large'
}

/**
 * Pages d'authentification et de verification : panneau navy (logo,
 * accroche) a gauche sur ordinateur, contenu seul sur mobile.
 */
export function MiseEnPageAuth({ accroche, points = [], children, largeur = 'etroite' }: MiseEnPageAuthProps) {
  return (
    <div className="grid min-h-[calc(100svh-4.5rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative isolate hidden overflow-hidden bg-navy px-12 py-14 lg:flex lg:flex-col xl:px-16">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: [
              'radial-gradient(55% 50% at 90% 0%, color-mix(in srgb, var(--color-accent) 30%, transparent), transparent 70%)',
              'radial-gradient(50% 50% at 0% 100%, rgba(143, 179, 219, 0.18), transparent 70%)',
              'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
            ].join(','),
            backgroundSize: 'auto, auto, 22px 22px',
          }}
        />
        <Link to="/" aria-label="Lendly, accueil" className="no-underline">
          <Logo size={34} className="text-white" />
        </Link>
        <div className="my-auto max-w-md py-12">
          <p className="font-display text-4xl leading-tight font-bold text-white xl:text-5xl">{accroche}</p>
          {points.length > 0 && (
            <ul className="mt-10 space-y-4">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-white/85">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-accent">
                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="text-sm text-white/60">© {new Date().getFullYear()} Lendly</p>
      </aside>

      <div className="flex justify-center px-4 py-10 sm:px-8 sm:py-14">
        <div className={`w-full ${largeur === 'large' ? 'max-w-2xl' : 'max-w-md'}`}>{children}</div>
      </div>
    </div>
  )
}
