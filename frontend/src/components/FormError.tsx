import { AlertCircle } from 'lucide-react'

interface FormErrorProps {
  message?: string | null
}

/** Erreur globale d'un formulaire (reponse de l'API). */
export function FormError({ message }: FormErrorProps) {
  if (!message) {
    return null
  }

  return (
    <p
      role="alert"
      className="mb-5 flex animate-fade-in items-start gap-2.5 rounded-2xl border border-error/25 bg-error-bg px-4 py-3 text-sm font-semibold text-error"
    >
      <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  )
}
