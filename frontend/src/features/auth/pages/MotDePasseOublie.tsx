import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../../components/Button'
import { FormError } from '../../../components/FormError'
import { Layout } from '../../../components/Layout'
import { TextField } from '../../../components/TextField'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { useForgotPassword } from '../hooks/useForgotPassword'

const schemaMotDePasseOublie = z.object({
  email: z.string().min(1, "L'e-mail est requis.").email('E-mail invalide.'),
})

type FormulaireMotDePasseOublie = z.infer<typeof schemaMotDePasseOublie>

export function MotDePasseOublie() {
  const { mutate, isPending, isSuccess, error } = useForgotPassword()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormulaireMotDePasseOublie>({ resolver: zodResolver(schemaMotDePasseOublie) })

  if (isSuccess) {
    return (
      <Layout>
        <div className="rounded-2xl border border-border bg-bg p-8 text-center shadow-soft">
          <h1 className="mb-4 text-2xl">Mot de passe oublie</h1>
          <p className="text-text-muted">Si cet e-mail existe, un lien de reinitialisation vient d'etre envoye.</p>
          <div className="mt-6 text-sm text-text-muted">
            <Link to="/connexion" className="font-semibold hover:underline">
              Retour a la connexion
            </Link>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="rounded-2xl border border-border bg-bg p-8 shadow-soft">
        <h1 className="mb-6 text-center text-2xl">Mot de passe oublie</h1>
        <form onSubmit={handleSubmit((donnees) => mutate(donnees))}>
          <FormError message={error ? extraireMessageErreur(error) : null} />
          <TextField label="E-mail" type="email" erreur={errors.email?.message} {...register('email')} />
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Envoi...' : 'Envoyer le lien de reinitialisation'}
          </Button>
        </form>
        <div className="mt-6 text-center text-sm text-text-muted">
          <Link to="/connexion" className="font-semibold hover:underline">
            Retour a la connexion
          </Link>
        </div>
      </div>
    </Layout>
  )
}
