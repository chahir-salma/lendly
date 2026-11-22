import { LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { classesBouton, cx } from './ui/classes'
import type { TailleBouton, VarianteBouton } from './ui/classes'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "primary" (corail, par defaut), "navy", "secondary" (contour), "ghost", "danger", "blanc". */
  variant?: VarianteBouton
  taille?: TailleBouton
  /** Pleine largeur (par defaut, pour les formulaires). */
  fullWidth?: boolean
  /** Affiche un indicateur et desactive le bouton pendant une action. */
  enCours?: boolean
  icone?: ReactNode
}

export function Button({
  variant = 'primary',
  taille = 'md',
  fullWidth = true,
  enCours = false,
  icone,
  className,
  type = 'button',
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(classesBouton({ variante: variant, taille, pleineLargeur: fullWidth }), className)}
      disabled={disabled || enCours}
      aria-busy={enCours || undefined}
      {...props}
    >
      {enCours ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : icone}
      {children}
    </button>
  )
}
