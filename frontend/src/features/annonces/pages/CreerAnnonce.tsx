import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { FormError } from '../../../components/FormError'
import { Layout } from '../../../components/Layout'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { ChampsAnnonce } from '../components/ChampsAnnonce'
import { useCreateAnnonce } from '../hooks/useCreateAnnonce'
import { schemaAnnonce } from '../lib/formulaireAnnonce'
import type { FormulaireAnnonce, FormulaireAnnonceSaisie } from '../lib/formulaireAnnonce'

export function CreerAnnonce() {
  const navigate = useNavigate()
  const { mutate: creer, isPending, error } = useCreateAnnonce()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormulaireAnnonceSaisie, unknown, FormulaireAnnonce>({
    resolver: zodResolver(schemaAnnonce),
    defaultValues: { type_offre: 'location' },
  })
  const typeOffre = useWatch({ control, name: 'type_offre' })

  // Une fois creee, l'annonce s'ouvre en modification pour ajouter les photos.
  const onSubmit = (donnees: FormulaireAnnonce) => {
    creer(donnees, {
      onSuccess: (annonce) => navigate(`/annonces/${annonce.id}/modifier`, { state: { vientDEtreCreee: true } }),
    })
  }

  return (
    <Layout wide>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold sm:text-4xl">Publier un objet</h1>
        <p className="mt-2 mb-8 text-text-muted">
          Décrivez votre objet. Vous ajouterez les photos à l’étape suivante, puis l’annonce partira en modération.
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="rounded-3xl border border-border bg-bg p-6 shadow-soft sm:p-8">
          <FormError message={error ? extraireMessageErreur(error) : null} />
          <ChampsAnnonce register={register} errors={errors} typeOffre={typeOffre} />
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Création…' : 'Continuer : ajouter des photos'}
          </Button>
        </form>
      </div>
    </Layout>
  )
}
