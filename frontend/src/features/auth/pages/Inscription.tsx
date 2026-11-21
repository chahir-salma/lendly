import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../../components/Button'
import { ChoixTypeCompte } from '../../../components/ChoixTypeCompte'
import { FormError } from '../../../components/FormError'
import { ChampMotDePasse } from '../../../components/ChampMotDePasse'
import { MiseEnPageAuth } from '../../../components/MiseEnPageAuth'
import { TextField } from '../../../components/TextField'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { redirectionSure } from '../../../lib/reservation'
import { champsTypeCompte, verifierSecteur, versApiTypeCompte } from '../../../lib/typeCompte'
import { useRegister } from '../hooks/useRegister'

const schemaInscription = z
  .object({
    nom: z.string().min(1, 'Le nom est requis.'),
    prenom: z.string().min(1, 'Le prénom est requis.'),
    email: z.string().min(1, "L'e-mail est requis.").email('E-mail invalide.'),
    telephone: z.string().min(1, 'Le téléphone est requis.'),
    mot_de_passe: z
      .string()
      .min(8, 'Au moins 8 caractères.')
      .regex(/[a-zA-Z]/, 'Doit contenir au moins une lettre.')
      .regex(/[0-9]/, 'Doit contenir au moins un chiffre.'),
    mot_de_passe_confirmation: z.string(),
    ...champsTypeCompte,
  })
  .superRefine(verifierSecteur)
  .refine((donnees) => donnees.mot_de_passe === donnees.mot_de_passe_confirmation, {
    message: 'Les mots de passe ne correspondent pas.',
    path: ['mot_de_passe_confirmation'],
  })

type FormulaireInscription = z.infer<typeof schemaInscription>

export function Inscription() {
  const navigate = useNavigate()
  const [parametres] = useSearchParams()
  const redirection = redirectionSure(parametres.get('redirection'))
  const { mutate, isPending, error } = useRegister()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormulaireInscription>({
    resolver: zodResolver(schemaInscription),
    defaultValues: { type_compte: 'particulier' },
  })
  const typeCompte = useWatch({ control, name: 'type_compte' })

  const onSubmit = (donnees: FormulaireInscription) => {
    mutate({ ...donnees, ...versApiTypeCompte(donnees) }, { onSuccess: () => navigate(redirection ?? '/verification') })
  }

  return (
    <MiseEnPageAuth
      largeur="large"
      accroche={
        <>
          Prêtez ce qui dort, <span className="text-accent">empruntez</span> ce qu’il vous faut.
        </>
      }
      points={[
        'Un seul compte pour prêter et emprunter',
        'Particuliers et professionnels bienvenus',
        'Identité vérifiée pour des échanges en confiance',
      ]}
    >
      <h1 className="text-3xl font-bold sm:text-4xl">Créer un compte</h1>
      <p className="mt-2 mb-8 text-text-muted">En moins de deux minutes.</p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormError message={error ? extraireMessageErreur(error) : null} />
        <ChoixTypeCompte
          champType={register('type_compte')}
          champSecteur={register('id_secteur')}
          typeCompte={typeCompte}
          erreurType={errors.type_compte?.message}
          erreurSecteur={errors.id_secteur?.message}
        />
        <div className="grid gap-x-4 sm:grid-cols-2">
          <TextField label="Prénom" autoComplete="given-name" erreur={errors.prenom?.message} {...register('prenom')} />
          <TextField label="Nom" autoComplete="family-name" erreur={errors.nom?.message} {...register('nom')} />
        </div>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <TextField
            label="E-mail"
            type="email"
            autoComplete="email"
            erreur={errors.email?.message}
            {...register('email')}
          />
          <TextField
            label="Téléphone"
            type="tel"
            autoComplete="tel"
            erreur={errors.telephone?.message}
            {...register('telephone')}
          />
        </div>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <ChampMotDePasse
            label="Mot de passe"
            autoComplete="new-password"
            aide="8 caractères minimum, avec une lettre et un chiffre."
            erreur={errors.mot_de_passe?.message}
            {...register('mot_de_passe')}
          />
          <ChampMotDePasse
            label="Confirmer le mot de passe"
            autoComplete="new-password"
            erreur={errors.mot_de_passe_confirmation?.message}
            {...register('mot_de_passe_confirmation')}
          />
        </div>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Création du compte…' : 'Créer mon compte'}
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-text-muted">
        Déjà un compte ?{' '}
        <Link
          to={redirection ? `/connexion?redirection=${encodeURIComponent(redirection)}` : '/connexion'}
          className="font-bold text-primary hover:underline"
        >
          Se connecter
        </Link>
      </p>
    </MiseEnPageAuth>
  )
}
