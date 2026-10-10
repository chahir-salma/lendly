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

  return (
    <div className="champ">
      <label htmlFor={champId}>{label}</label>
      <input
        ref={ref}
        id={champId}
        name={name}
        className={['champ-input', className].filter(Boolean).join(' ')}
        aria-invalid={erreur ? true : undefined}
        {...props}
      />
      {erreur && <p className="champ-erreur">{erreur}</p>}
    </div>
  )
})
