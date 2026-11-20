import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../../components/Button'
import { ChoixTypeCompte } from '../../../components/ChoixTypeCompte'
import { FormError } from '../../../components/FormError'
import { Layout } from '../../../components/Layout'
import { TextField } from '../../../components/TextField'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { champsTypeCompte, verifierSecteur, versApiTypeCompte } from '../../../lib/typeCompte'
import { useRegister } from '../hooks/useRegister'

const schemaInscription = z
  .object({
    nom: z.string().min(1, 'Le nom est requis.'),
    prenom: z.string().min(1, 'Le prenom est requis.'),
    email: z.string().min(1, "L'e-mail est requis.").email('E-mail invalide.'),
    telephone: z.string().min(1, 'Le telephone est requis.'),
    mot_de_passe: z
      .string()
      .min(8, 'Au moins 8 caracteres.')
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
    mutate({ ...donnees, ...versApiTypeCompte(donnees) }, { onSuccess: () => navigate('/profil') })
  }

  return (
    <Layout>
      <div className="rounded-2xl border border-border bg-bg p-8 shadow-soft">
        <h1 className="mb-6 text-center text-2xl">Inscription</h1>
        <form onSubmit={handleSubmit(onSubmit)}>
          <FormError message={error ? extraireMessageErreur(error) : null} />
          <ChoixTypeCompte
            champType={register('type_compte')}
            champSecteur={register('id_secteur')}
            typeCompte={typeCompte}
            erreurType={errors.type_compte?.message}
            erreurSecteur={errors.id_secteur?.message}
          />
          <TextField label="Nom" erreur={errors.nom?.message} {...register('nom')} />
          <TextField label="Prenom" erreur={errors.prenom?.message} {...register('prenom')} />
          <TextField label="E-mail" type="email" erreur={errors.email?.message} {...register('email')} />
          <TextField label="Telephone" erreur={errors.telephone?.message} {...register('telephone')} />
          <TextField
            label="Mot de passe"
            type="password"
            erreur={errors.mot_de_passe?.message}
            {...register('mot_de_passe')}
          />
          <TextField
            label="Confirmer le mot de passe"
            type="password"
            erreur={errors.mot_de_passe_confirmation?.message}
            {...register('mot_de_passe_confirmation')}
          />
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Inscription...' : "S'inscrire"}
          </Button>
        </form>
        <div className="mt-6 text-center text-sm text-text-muted">
          <p>
            Deja un compte ?{' '}
            <Link to="/connexion" className="font-semibold hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  )
}
