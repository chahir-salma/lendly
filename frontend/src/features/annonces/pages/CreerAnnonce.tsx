import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { FormError } from '../../../components/FormError'
import { Layout } from '../../../components/Layout'
import { useAuth } from '../../../hooks/useAuth'
import { extraireMessageErreur } from '../../../lib/erreurs'
import type { StatutKyc } from '../../../types/utilisateur'
import { ChampsAnnonce } from '../components/ChampsAnnonce'
import { useCreateAnnonce } from '../hooks/useCreateAnnonce'
import { schemaAnnonce } from '../lib/formulaireAnnonce'
import type { FormulaireAnnonce, FormulaireAnnonceSaisie } from '../lib/formulaireAnnonce'

const messagesVerification: Record<Exclude<StatutKyc, 'verifie'>, string> = {
  non_verifie:
    'Pour la sécurité de tous, chaque membre doit faire vérifier son identité (CIN et selfie) avant de prêter ou d’emprunter. L’envoi des pièces sera bientôt disponible depuis votre profil.',
  en_attente: 'Votre dossier est en cours de vérification par notre équipe. Vous pourrez publier dès sa validation.',
  a_completer:
    'Votre dossier de vérification est à compléter : une pièce manque ou est illisible. Renvoyez-la depuis votre profil pour pouvoir publier.',
}

export function CreerAnnonce() {
  const navigate = useNavigate()
  const { utilisateur } = useAuth()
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

  // Preter exige une identite verifiee (le serveur refuse aussi la creation).
  if (utilisateur && utilisateur.statut_kyc !== 'verifie') {
    return (
      <Layout wide>
        <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-bg p-8 text-center shadow-soft sm:p-12">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary">
            <ShieldCheck size={30} aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-3xl font-bold">Vérification d’identité requise</h1>
          <p className="mt-3 text-text-muted">{messagesVerification[utilisateur.statut_kyc]}</p>
          <Link
            to="/annonces"
            className="mt-8 inline-flex min-h-12 items-center rounded-full bg-navy px-6 font-bold text-white no-underline transition hover:bg-primary-hover"
          >
            Parcourir les annonces
          </Link>
        </div>
      </Layout>
    )
  }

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
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-3xl border border-border bg-bg p-6 shadow-soft sm:p-8"
        >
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
