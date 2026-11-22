import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { cx } from './classes'

interface ModalProps {
  ouvert: boolean
  onFermer: () => void
  titre: string
  description?: ReactNode
  children?: ReactNode
  /** Boutons d'action, alignes en bas a droite. */
  actions?: ReactNode
  taille?: 'sm' | 'md' | 'lg'
}

const largeurs = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' }

/**
 * Fenetre modale sur l'element natif <dialog> : focus piege, Echap pour
 * fermer et fond assombri geres par le navigateur.
 */
export function Modal({ ouvert, onFermer, titre, description, children, actions, taille = 'md' }: ModalProps) {
  const dialogue = useRef<HTMLDialogElement>(null)
  const idTitre = useId()

  useEffect(() => {
    const element = dialogue.current
    if (!element) return

    if (ouvert && !element.open) {
      element.showModal()
    } else if (!ouvert && element.open) {
      element.close()
    }
  }, [ouvert])

  return (
    <dialog
      ref={dialogue}
      aria-labelledby={idTitre}
      onClose={onFermer}
      onClick={(evenement) => {
        // Clic sur le fond (hors du contenu) : fermeture.
        if (evenement.target === dialogue.current) onFermer()
      }}
      className={cx(
        'm-auto w-[calc(100%-2rem)] rounded-3xl border border-border bg-bg p-0 text-text shadow-float backdrop:bg-navy/50 backdrop:backdrop-blur-sm open:animate-apparition',
        largeurs[taille],
      )}
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={idTitre} className="text-2xl font-bold">
            {titre}
          </h2>
          <button
            type="button"
            onClick={onFermer}
            aria-label="Fermer"
            className="-mt-1 -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-text-muted transition hover:bg-surface hover:text-ink"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {description && <div className="mt-2 text-text-muted">{description}</div>}
        {children && <div className="mt-5">{children}</div>}
        {actions && <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">{actions}</div>}
      </div>
    </dialog>
  )
}
