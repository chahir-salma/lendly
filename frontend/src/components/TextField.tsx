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
    <div className="mb-4 flex flex-col gap-1 text-left">
      <label htmlFor={champId} className="text-sm font-semibold text-text">
        {label}
      </label>
      <input
        ref={ref}
        id={champId}
        name={name}
        className={[
          'min-h-11 rounded-xl border border-border bg-bg px-3 text-text transition focus:border-primary focus:ring-4 focus:ring-primary-light focus:outline-none',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        aria-invalid={erreur ? true : undefined}
        {...props}
      />
      {erreur && <p className="text-xs text-error">{erreur}</p>}
    </div>
  )
})
