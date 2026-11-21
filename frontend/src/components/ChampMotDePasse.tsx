import { Eye, EyeOff } from 'lucide-react'
import { forwardRef, useState } from 'react'
import type { InputHTMLAttributes } from 'react'

interface ChampMotDePasseProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  erreur?: string
  aide?: string
}

/** Champ mot de passe avec bouton afficher / masquer. */
export const ChampMotDePasse = forwardRef<HTMLInputElement, ChampMotDePasseProps>(function ChampMotDePasse(
  { label, erreur, aide, id, name, className, ...props },
  ref,
) {
  const [visible, setVisible] = useState(false)
  const champId = id ?? name
  const idAide = `${champId}-aide`
  const idErreur = `${champId}-erreur`

  return (
    <div className="mb-5 flex flex-col gap-1.5 text-left">
      <label htmlFor={champId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={champId}
          name={name}
          type={visible ? 'text' : 'password'}
          className={[
            'min-h-12 w-full rounded-xl border bg-bg py-2 pr-12 pl-4 text-text transition focus:ring-4 focus:outline-none',
            erreur
              ? 'border-error focus:border-error focus:ring-error-bg'
              : 'border-border focus:border-primary focus:ring-primary-light',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={[aide ? idAide : null, erreur ? idErreur : null].filter(Boolean).join(' ') || undefined}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          aria-pressed={visible}
          className="absolute top-1/2 right-1.5 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted transition hover:bg-surface hover:text-ink"
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {aide && !erreur && (
        <p id={idAide} className="text-xs text-text-muted">
          {aide}
        </p>
      )}
      {erreur && (
        <p id={idErreur} className="text-xs font-semibold text-error">
          {erreur}
        </p>
      )}
    </div>
  )
})
