import { AlertTriangle, RotateCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { extraireMessageErreur } from '../../lib/erreurs'
import { Button } from '../Button'
import { cx } from './classes'

interface EmptyStateProps {
  icone: ReactNode
  titre: string
  description?: ReactNode
  /** Bouton ou lien d'action. */
  action?: ReactNode
  className?: string
}

/** Etat vide : pastille illustree, texte utile, action pour avancer. */
export function EmptyState({ icone, titre, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cx(
        'flex animate-apparition flex-col items-center rounded-3xl border border-dashed border-border-strong bg-bg-subtle px-6 py-14 text-center',
        className,
      )}
    >
      <span className="relative inline-flex h-20 w-20 items-center justify-center">
        <span aria-hidden="true" className="absolute inset-0 rounded-full bg-primary-light" />
        <span aria-hidden="true" className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-accent-light" />
        <span className="relative text-primary">{icone}</span>
      </span>
      <h2 className="mt-5 text-2xl font-bold">{titre}</h2>
      {description && <p className="mt-2 max-w-md text-text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

interface ErrorStateProps {
  erreur?: unknown
  titre?: string
  onReessayer?: () => void
  enCours?: boolean
  className?: string
}

/** Erreur de chargement, avec bouton "Reessayer". */
export function ErrorState({
  erreur,
  titre = 'Impossible de charger cette page',
  onReessayer,
  enCours,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cx(
        'flex flex-col items-center rounded-3xl border border-error/30 bg-error-bg px-6 py-10 text-center',
        className,
      )}
    >
      <AlertTriangle size={28} className="text-error" aria-hidden="true" />
      <h2 className="mt-3 text-xl font-bold">{titre}</h2>
      <p className="mt-1 max-w-md text-sm text-text">
        {extraireMessageErreur(erreur, 'Vérifiez votre connexion puis réessayez.')}
      </p>
      {onReessayer && (
        <Button
          variant="secondary"
          taille="sm"
          fullWidth={false}
          enCours={enCours}
          icone={<RotateCw size={16} aria-hidden="true" />}
          onClick={onReessayer}
          className="mt-5"
        >
          Réessayer
        </Button>
      )}
    </div>
  )
}
