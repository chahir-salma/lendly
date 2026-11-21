import { forwardRef } from 'react'
import type { InputHTMLAttributes } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  erreur?: string
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, erreur, id, name, className, ...props },
  ref,
) {
  const champId = id ?? name
  const idErreur = `${champId}-erreur`

  return (
    <div className="mb-5 flex flex-col gap-1.5 text-left">
      <label htmlFor={champId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        ref={ref}
        id={champId}
        name={name}
        className={[
          'min-h-12 rounded-xl border bg-bg px-4 text-text transition focus:ring-4 focus:outline-none',
          erreur
            ? 'border-error focus:border-error focus:ring-error-bg'
            : 'border-border focus:border-primary focus:ring-primary-light',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? idErreur : undefined}
        {...props}
      />
      {erreur && (
        <p id={idErreur} className="text-xs font-semibold text-error">
          {erreur}
        </p>
      )}
    </div>
  )
})
