import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../../components/Button'
import { FormError } from '../../../components/FormError'
import { Layout } from '../../../components/Layout'
import { TextField } from '../../../components/TextField'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { useResetPassword } from '../hooks/useResetPassword'

const schemaReinitialisation = z
  .object({
    mot_de_passe: z
      .string()
      .min(8, 'Au moins 8 caracteres.')
      .regex(/[a-zA-Z]/, 'Doit contenir au moins une lettre.')
      .regex(/[0-9]/, 'Doit contenir au moins un chiffre.'),
    mot_de_passe_confirmation: z.string(),
  })
  .refine((donnees) => donnees.mot_de_passe === donnees.mot_de_passe_confirmation, {
    message: 'Les mots de passe ne correspondent pas.',
    path: ['mot_de_passe_confirmation'],
  })

type FormulaireReinitialisation = z.infer<typeof schemaReinitialisation>

export function ReinitialiserMotDePasse() {
  const navigate = useNavigate()
  const [parametres] = useSearchParams()
  const token = parametres.get('token') ?? ''
  const email = parametres.get('email') ?? ''

  const { mutate, isPending, error } = useResetPassword()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormulaireReinitialisation>({ resolver: zodResolver(schemaReinitialisation) })

  if (!token || !email) {
    return (
      <Layout>
        <div className="rounded-2xl border border-border bg-bg p-8 text-center shadow-soft">
          <h1 className="mb-4 text-2xl">Lien invalide</h1>
          <p className="text-text-muted">
            Ce lien de reinitialisation est incomplet.{' '}
            <Link to="/mot-de-passe-oublie" className="font-semibold hover:underline">
              Refaire une demande
            </Link>
          </p>
        </div>
      </Layout>
    )
  }

  const onSubmit = (donnees: FormulaireReinitialisation) => {
    mutate(
      { ...donnees, token, email },
      { onSuccess: () => navigate('/connexion') },
    )
  }

  return (
    <Layout>
      <div className="rounded-2xl border border-border bg-bg p-8 shadow-soft">
        <h1 className="mb-6 text-center text-2xl">Reinitialiser le mot de passe</h1>
        <form onSubmit={handleSubmit(onSubmit)}>
          <FormError message={error ? extraireMessageErreur(error) : null} />
          <TextField
            label="Nouveau mot de passe"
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
            {isPending ? 'Enregistrement...' : 'Reinitialiser le mot de passe'}
          </Button>
        </form>
      </div>
    </Layout>
  )
}
