interface FormErrorProps {
  message?: string | null
}

export function FormError({ message }: FormErrorProps) {
  if (!message) {
    return null
  }

  return (
    <p role="alert" className="form-erreur">
      {message}
    </p>
  )
}
