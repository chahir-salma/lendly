import type { ButtonHTMLAttributes } from 'react'

type ButtonVariant = 'primary' | 'secondary'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  fullWidth?: boolean
}

const classesBase =
  'inline-flex min-h-11 items-center justify-center rounded-full px-6 font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60'

const classesVariant: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white shadow-[0_4px_14px_rgba(31,157,108,0.25)] hover:bg-primary-hover hover:shadow-[0_6px_18px_rgba(31,157,108,0.32)]',
  secondary: 'border border-border bg-transparent text-text hover:border-primary hover:text-primary',
}

export function Button({ variant = 'primary', fullWidth = true, className, type = 'button', ...props }: ButtonProps) {
  const classes = [classesBase, fullWidth ? 'w-full' : 'w-auto', classesVariant[variant], className]
    .filter(Boolean)
    .join(' ')

  return <button type={type} className={classes} {...props} />
}
