import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../../components/Button'
import { FormError } from '../../../components/FormError'
import { ChampMotDePasse } from '../../../components/ChampMotDePasse'
import { MiseEnPageAuth } from '../../../components/MiseEnPageAuth'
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
    <MiseEnPageAuth
      accroche={
        <>
          Bon retour <span className="text-accent">parmi nous.</span>
        </>
      }
      points={[
        'Retrouvez vos annonces et vos réservations',
        'Répondez aux demandes en moins de 24 h',
        'Échangez entre membres vérifiés',
      ]}
    >
      <h1 className="text-3xl font-bold sm:text-4xl">Connexion</h1>
      <p className="mt-2 mb-8 text-text-muted">
        {redirection ? 'Connectez-vous pour continuer votre réservation.' : 'Heureux de vous revoir sur Lendly.'}
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormError message={error ? extraireMessageErreur(error) : null} />
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          erreur={errors.email?.message}
          {...register('email')}
        />
        <ChampMotDePasse
          label="Mot de passe"
          autoComplete="current-password"
          erreur={errors.mot_de_passe?.message}
          {...register('mot_de_passe')}
        />
        <div className="-mt-2 mb-6 text-right">
          <Link to="/mot-de-passe-oublie" className="text-sm font-semibold text-primary hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Connexion…' : 'Se connecter'}
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-text-muted">
        Pas encore de compte ?{' '}
        <Link
          to={redirection ? `/inscription?redirection=${encodeURIComponent(redirection)}` : '/inscription'}
          className="font-bold text-primary hover:underline"
        >
          Créer un compte
        </Link>
      </p>
    </MiseEnPageAuth>
  )
}
