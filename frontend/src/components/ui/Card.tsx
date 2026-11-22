import type { HTMLAttributes } from 'react'
import { cx } from './classes'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Espacement interieur. */
  padding?: 'none' | 'sm' | 'md' | 'lg'
  /** Ombre plus marquee au survol (carte cliquable). */
  interactive?: boolean
  as?: 'div' | 'section' | 'article' | 'aside'
}

const paddings = { none: '', sm: 'p-4', md: 'p-5 sm:p-6', lg: 'p-6 sm:p-8' }

/** Carte : fond, bordure discrete, coins arrondis, ombre douce. */
export function Card({ padding = 'md', interactive = false, as: Balise = 'div', className, ...props }: CardProps) {
  return (
    <Balise
      className={cx(
        'rounded-3xl border border-border bg-bg shadow-soft',
        paddings[padding],
        interactive && 'transition duration-200 hover:-translate-y-0.5 hover:shadow-card',
        className,
      )}
      {...props}
    />
  )
}
