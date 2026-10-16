import type { StatutAnnonce } from '../types/annonce'

export function accentIconClass(className = ''): string {
  return `bg-primary-light text-primary ${className}`.trim()
}

export function categoryChipClass(className = ''): string {
  return `inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-bold text-text ${className}`.trim()
}

const statutBadgeClasses: Record<StatutAnnonce, string> = {
  brouillon: 'bg-surface text-text-muted',
  en_moderation: 'bg-butter text-butter-ink',
  publiee: 'bg-primary-light text-primary-hover',
  refusee: 'bg-error-bg text-error',
  archivee: 'bg-surface text-text-muted',
}

export function statutBadgeClass(statut: StatutAnnonce, className = ''): string {
  return `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${statutBadgeClasses[statut]} ${className}`.trim()
}
