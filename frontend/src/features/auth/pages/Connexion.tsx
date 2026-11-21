import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../../components/Button'
import { FormError } from '../../../components/FormError'
import { Layout } from '../../../components/Layout'
import { TextField } from '../../../components/TextField'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { redirectionSure } from '../../../lib/reservation'
import { useLogin } from '../hooks/useLogin'

const schemaConnexion = z.object({
  email: z.string().min(1, "L'e-mail est requis.").email('E-mail invalide.'),
  mot_de_passe: z.string().min(1, 'Le mot de passe est requis.'),
})

type FormulaireConnexion = z.infer<typeof schemaConnexion>

export function Connexion() {
  const navigate = useNavigate()
  const [parametres] = useSearchParams()
  // Retour sur la page d'origine apres connexion (ex. annonce a reserver).
  const redirection = redirectionSure(parametres.get('redirection'))
  const { mutate, isPending, error } = useLogin()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormulaireConnexion>({ resolver: zodResolver(schemaConnexion) })

  const onSubmit = (donnees: FormulaireConnexion) => {
    mutate(donnees, { onSuccess: () => navigate(redirection ?? '/profil') })
  }

  return (
    <Layout>
      <div className="rounded-2xl border border-border bg-bg p-8 shadow-soft">
        <h1 className="mb-6 text-center text-2xl">Connexion</h1>
        <form onSubmit={handleSubmit(onSubmit)}>
          <FormError message={error ? extraireMessageErreur(error) : null} />
          <TextField label="E-mail" type="email" erreur={errors.email?.message} {...register('email')} />
          <TextField
            label="Mot de passe"
            type="password"
            erreur={errors.mot_de_passe?.message}
            {...register('mot_de_passe')}
          />
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Connexion...' : 'Se connecter'}
          </Button>
        </form>
        <div className="mt-6 space-y-2 text-center text-sm text-text-muted">
          <p>
            <Link to="/mot-de-passe-oublie" className="font-semibold hover:underline">
              Mot de passe oublie ?
            </Link>
          </p>
          <p>
            Pas encore de compte ?{' '}
            <Link to="/inscription" className="font-semibold hover:underline">
              S'inscrire
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  )
}
