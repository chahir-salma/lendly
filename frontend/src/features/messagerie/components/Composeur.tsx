import { LoaderCircle, SendHorizontal } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { LONGUEUR_MAX_MESSAGE } from '../lib/messages'

interface ComposeurProps {
  onEnvoyer: (contenu: string, apresEnvoi: () => void) => void
  enCours: boolean
  erreur: string | null
  placeholder?: string
}

/**
 * Zone de saisie d'un message. Entree envoie (sur ordinateur), Maj+Entree
 * passe a la ligne ; sur mobile, le bouton envoie.
 */
export function Composeur({ onEnvoyer, enCours, erreur, placeholder = 'Écrire un message…' }: ComposeurProps) {
  const [contenu, setContenu] = useState('')
  const texte = contenu.trim()
  const tropLong = contenu.length > LONGUEUR_MAX_MESSAGE

  const envoyer = (evenement?: FormEvent) => {
    evenement?.preventDefault()
    if (texte && !tropLong && !enCours) {
      onEnvoyer(texte, () => setContenu(''))
    }
  }

  const onTouche = (evenement: KeyboardEvent<HTMLTextAreaElement>) => {
    const ecranTactile = window.matchMedia('(pointer: coarse)').matches
    if (evenement.key === 'Enter' && !evenement.shiftKey && !ecranTactile) {
      evenement.preventDefault()
      envoyer()
    }
  }

  return (
    <form onSubmit={envoyer} className="border-t border-border bg-bg p-3">
      {erreur && (
        <p role="alert" className="mb-2 text-sm font-semibold text-error">
          {erreur}
        </p>
      )}
      <div className="flex items-end gap-2">
        <label htmlFor="composeur" className="sr-only">
          Votre message
        </label>
        <textarea
          id="composeur"
          rows={1}
          value={contenu}
          onChange={(evenement) => setContenu(evenement.target.value)}
          onKeyDown={onTouche}
          placeholder={placeholder}
          aria-invalid={tropLong || undefined}
          className="[field-sizing:content] max-h-40 min-h-11 flex-1 resize-none rounded-2xl border border-border bg-bg px-4 py-2.5 text-text focus:border-primary focus:ring-4 focus:ring-primary-light focus:outline-none"
        />
        <button
          type="submit"
          disabled={!texte || tropLong || enCours}
          aria-label="Envoyer"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cta text-white transition hover:bg-cta-hover disabled:opacity-50"
        >
          {enCours ? (
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
          ) : (
            <SendHorizontal size={20} aria-hidden="true" />
          )}
        </button>
      </div>
      {contenu.length > LONGUEUR_MAX_MESSAGE * 0.9 && (
        <p className={`mt-1 text-right text-xs ${tropLong ? 'font-semibold text-error' : 'text-text-muted'}`}>
          {contenu.length} / {LONGUEUR_MAX_MESSAGE}
        </p>
      )}
    </form>
  )
}
