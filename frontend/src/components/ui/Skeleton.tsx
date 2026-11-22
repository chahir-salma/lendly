import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from './classes'

/**
 * Bloc de chargement anime (reflet qui glisse). Masque aux lecteurs
 * d'ecran : le conteneur annonce le chargement (voir Chargement).
 */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        'animate-shimmer rounded-xl bg-[linear-gradient(90deg,var(--color-surface)_25%,var(--color-surface-strong)_50%,var(--color-surface)_75%)] bg-[length:200%_100%]',
        className,
      )}
      {...props}
    />
  )
}

/** Conteneur d'un chargement : annonce "Chargement" aux lecteurs d'ecran. */
export function Chargement({
  libelle = 'Chargement…',
  className,
  children,
}: {
  libelle?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">{libelle}</span>
      {children}
    </div>
  )
}
