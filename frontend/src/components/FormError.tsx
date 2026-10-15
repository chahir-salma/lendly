interface FormErrorProps {
  message?: string | null
}

export function FormError({ message }: FormErrorProps) {
  if (!message) {
    return null
  }

  return (
    <p role="alert" className="mb-4 rounded-xl bg-error-bg px-3 py-3 text-sm text-error">
      {message}
    </p>
  )
}
