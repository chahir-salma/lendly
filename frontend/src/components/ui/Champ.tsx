import { forwardRef } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { classesChamp, cx } from './classes'

interface EnveloppeProps {
  id: string
  label: string
  erreur?: string
  aide?: ReactNode
  children: ReactNode
  className?: string
}

/** Libelle, champ, aide et message d'erreur relies pour les lecteurs d'ecran. */
function Enveloppe({ id, label, erreur, aide, children, className }: EnveloppeProps) {
  return (
    <div className={cx('mb-5 flex flex-col gap-1.5 text-left', className)}>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {aide && !erreur && (
        <p id={`${id}-aide`} className="text-xs text-text-muted">
          {aide}
        </p>
      )}
      {erreur && (
        <p id={`${id}-erreur`} className="text-xs font-semibold text-error">
          {erreur}
        </p>
      )}
    </div>
  )
}

function decritPar(id: string, erreur?: string, aide?: ReactNode): string | undefined {
  if (erreur) return `${id}-erreur`
  if (aide) return `${id}-aide`

  return undefined
}

interface ChampCommun {
  label: string
  erreur?: string
  aide?: ReactNode
  classeConteneur?: string
}

export const Input = forwardRef<HTMLInputElement, ChampCommun & InputHTMLAttributes<HTMLInputElement>>(function Input(
  { label, erreur, aide, classeConteneur, id, name, className, ...props },
  ref,
) {
  const champId = id ?? name ?? label

  return (
    <Enveloppe id={champId} label={label} erreur={erreur} aide={aide} className={classeConteneur}>
      <input
        ref={ref}
        id={champId}
        name={name}
        className={cx(classesChamp(Boolean(erreur)), className)}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={decritPar(champId, erreur, aide)}
        {...props}
      />
    </Enveloppe>
  )
})

export const Select = forwardRef<HTMLSelectElement, ChampCommun & SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ label, erreur, aide, classeConteneur, id, name, className, children, ...props }, ref) {
    const champId = id ?? name ?? label

    return (
      <Enveloppe id={champId} label={label} erreur={erreur} aide={aide} className={classeConteneur}>
        <select
          ref={ref}
          id={champId}
          name={name}
          className={cx(classesChamp(Boolean(erreur)), 'cursor-pointer pr-10', className)}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={decritPar(champId, erreur, aide)}
          {...props}
        >
          {children}
        </select>
      </Enveloppe>
    )
  },
)

export const Textarea = forwardRef<HTMLTextAreaElement, ChampCommun & TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ label, erreur, aide, classeConteneur, id, name, className, rows = 5, ...props }, ref) {
    const champId = id ?? name ?? label

    return (
      <Enveloppe id={champId} label={label} erreur={erreur} aide={aide} className={classeConteneur}>
        <textarea
          ref={ref}
          id={champId}
          name={name}
          rows={rows}
          className={cx(classesChamp(Boolean(erreur)), 'py-3', className)}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={decritPar(champId, erreur, aide)}
          {...props}
        />
      </Enveloppe>
    )
  },
)
