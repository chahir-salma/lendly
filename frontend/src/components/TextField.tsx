import { forwardRef } from 'react'
import type { InputHTMLAttributes } from 'react'
import { classesChamp, cx } from './ui/classes'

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
        className={cx(classesChamp(Boolean(erreur)), className)}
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
