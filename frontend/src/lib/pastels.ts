export const PASTELS = ['mint', 'peach', 'butter', 'sky'] as const

export type Pastel = (typeof PASTELS)[number]

const badgeClasses: Record<Pastel, string> = {
  mint: 'bg-mint text-mint-ink',
  peach: 'bg-peach text-peach-ink',
  butter: 'bg-butter text-butter-ink',
  sky: 'bg-sky text-sky-ink',
}

export function pastelColorClass(pastel: Pastel): string {
  return badgeClasses[pastel]
}

export function pastelBadgeClass(pastel: Pastel, className = ''): string {
  return `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${badgeClasses[pastel]} ${className}`.trim()
}

export function pastelForId(id: number): Pastel {
  return PASTELS[id % PASTELS.length]
}
