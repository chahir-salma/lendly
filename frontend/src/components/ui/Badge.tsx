import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from './classes'

export type TonBadge = 'neutre' | 'primary' | 'succes' | 'attention' | 'info' | 'danger' | 'accent'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  ton?: TonBadge
  icone?: ReactNode
  taille?: 'sm' | 'md'
}

// Couples fond / texte verifies AA (voir index.css).
const tons: Record<TonBadge, string> = {
  neutre: 'bg-surface text-text',
  primary: 'bg-primary-light text-primary',
  succes: 'bg-success-bg text-success',
  attention: 'bg-warning-bg text-warning',
  info: 'bg-info-bg text-info',
  danger: 'bg-error-bg text-error',
  accent: 'bg-accent-light text-accent-ink',
}

/** Pastille de statut ou d'information. */
export function Badge({ ton = 'neutre', icone, taille = 'sm', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full font-bold whitespace-nowrap',
        taille === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm',
        tons[ton],
        className,
      )}
      {...props}
    >
      {icone}
      {children}
    </span>
  )
}
