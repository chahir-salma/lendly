/** Concatene des classes en ignorant les valeurs vides. */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}

export type VarianteBouton = 'primary' | 'navy' | 'secondary' | 'ghost' | 'danger' | 'blanc'
export type TailleBouton = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-bold no-underline transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55'

const variantes: Record<VarianteBouton, string> = {
  // Corail fonce (CTA) : action principale de l'ecran
  primary: 'bg-cta text-white shadow-soft hover:bg-cta-hover hover:shadow-card',
  // Marine plein : action importante mais secondaire
  navy: 'bg-navy text-white shadow-soft hover:bg-primary-hover hover:shadow-card',
  // Contour : action secondaire
  secondary: 'border-2 border-border-strong bg-bg text-ink hover:border-primary hover:text-primary',
  ghost: 'bg-transparent text-text hover:bg-primary-light hover:text-primary',
  danger: 'border-2 border-border bg-bg text-error hover:border-error hover:bg-error-bg',
  // Sur fond marine
  blanc: 'bg-white text-navy shadow-soft hover:bg-primary-light',
}

const tailles: Record<TailleBouton, string> = {
  sm: 'min-h-11 px-4 text-sm',
  md: 'min-h-12 px-6 text-base',
  lg: 'min-h-14 px-8 text-lg',
}

interface OptionsBouton {
  variante?: VarianteBouton
  taille?: TailleBouton
  pleineLargeur?: boolean
}

/** Classes d'un bouton, aussi utilisables sur un lien (<Link className={classesBouton()}>). */
export function classesBouton({
  variante = 'primary',
  taille = 'md',
  pleineLargeur = false,
}: OptionsBouton = {}): string {
  return cx(base, variantes[variante], tailles[taille], pleineLargeur && 'w-full')
}

/** Champ de saisie (input, select, textarea). */
export function classesChamp(enErreur = false): string {
  return cx(
    'w-full min-h-12 rounded-xl border bg-bg px-4 text-text transition placeholder:text-text-muted/80 focus:outline-none focus:ring-4 disabled:opacity-60',
    enErreur
      ? 'border-error focus:border-error focus:ring-error-bg'
      : 'border-border-strong focus:border-primary focus:ring-primary-light',
  )
}
