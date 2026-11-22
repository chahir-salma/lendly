import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, CheckCircle2, Eye, Info, SearchX } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { FormError } from '../../../components/FormError'
import { Layout } from '../../../components/Layout'
import { Chargement, EmptyState, Skeleton, SqueletteFormulaire, classesBouton } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { statutBadgeClass } from '../../../lib/pastels'
import { ChampsAnnonce } from '../components/ChampsAnnonce'
import { GestionDisponibilites } from '../components/GestionDisponibilites'
import { GestionPhotos } from '../components/GestionPhotos'
import { useAnnonce } from '../hooks/useAnnonce'
import { useUpdateAnnonce } from '../hooks/useUpdateAnnonce'
import { libellesStatut } from '../lib/statuts'
import { schemaAnnonce } from '../lib/formulaireAnnonce'
import type { FormulaireAnnonce, FormulaireAnnonceSaisie } from '../lib/formulaireAnnonce'

export function ModifierAnnonce() {
  const { id } = useParams<{ id: string }>()
  const idAnnonce = Number(id)
  const location = useLocation()
  const vientDEtreCreee = Boolean((location.state as { vientDEtreCreee?: boolean } | null)?.vientDEtreCreee)
  const { utilisateur } = useAuth()
  const { data: annonce, isLoading, isError } = useAnnonce(idAnnonce)
  const miseAJour = useUpdateAnnonce(idAnnonce)

  const formulaire = useForm<FormulaireAnnonceSaisie, unknown, FormulaireAnnonce>({
    resolver: zodResolver(schemaAnnonce),
  })
  const {
    handleSubmit,
    reset,
    formState: { isDirty },
  } = formulaire

  useEffect(() => {
    if (annonce) {
      reset({
        titre: annonce.titre,
        description: annonce.description,
        prix_par_jour: Number(annonce.prix_par_jour),
        ville: annonce.ville ?? '',
        quartier: annonce.quartier ?? '',
        adresse: annonce.adresse ?? '',
        latitude: annonce.latitude !== null ? Number(annonce.latitude) : null,
        longitude: annonce.longitude !== null ? Number(annonce.longitude) : null,
        id_categorie: annonce.categorie.id,
      })
    }
  }, [annonce, reset])

  if (isLoading) {
    return (
      <Layout wide>
        <Chargement libelle="Chargement de l’annonce…" className="mx-auto max-w-5xl">
          <Skeleton className="mb-8 h-10 w-72 rounded-2xl" />
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div className="rounded-3xl border border-border p-6 sm:p-8">
              <SqueletteFormulaire champs={5} />
            </div>
            <Skeleton className="h-80 rounded-3xl" />
          </div>
        </Chargement>
      </Layout>
    )
  }

  if (isError || !annonce || (utilisateur && annonce.proprietaire && annonce.proprietaire.id !== utilisateur.id)) {
    return (
      <Layout wide>
        <EmptyState
          icone={<SearchX size={32} aria-hidden="true" />}
          titre="Annonce introuvable"
          description="Elle n’existe pas ou ne vous appartient pas."
          action={
            <Link to="/mes-annonces" className={classesBouton({ variante: 'navy' })}>
              Retour à mes annonces
            </Link>
          }
        />
      </Layout>
    )
  }

  const onEnregistrer = (donnees: FormulaireAnnonce) => {
    // En cas de succes, le cache est mis a jour et l'effet ci-dessus recharge le formulaire.
    miseAJour.mutate(donnees)
  }

  return (
    <Layout wide>
      <div className="mx-auto max-w-5xl">
        <Link
          to="/mes-annonces"
          className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-muted no-underline hover:text-primary"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Mes annonces
        </Link>

        {vientDEtreCreee && (
          <p
            role="status"
            className="mb-6 flex items-start gap-3 rounded-2xl bg-mint px-5 py-4 text-sm font-semibold text-mint-ink"
          >
            <CheckCircle2 size={20} className="shrink-0" aria-hidden="true" />
            Annonce créée et envoyée à la modération. Ajoutez maintenant des photos : une annonce avec photos attire
            beaucoup plus de demandes.
          </p>
        )}

        {annonce.statut === 'refusee' && (
          <p className="mb-6 flex items-start gap-3 rounded-2xl bg-error-bg px-5 py-4 text-sm font-semibold text-error">
            <Info size={20} className="shrink-0" aria-hidden="true" />
            <span>
              Cette annonce a été refusée par la modération
              {annonce.motif_refus ? ` : « ${annonce.motif_refus} »` : '.'} Corrigez-la : à la prochaine modification,
              elle repartira en modération.
            </span>
          </p>
        )}

        {annonce.statut === 'publiee' && (
          <p className="mb-6 flex items-start gap-3 rounded-2xl bg-butter px-5 py-4 text-sm font-semibold text-butter-ink">
            <Info size={20} className="shrink-0" aria-hidden="true" />
            Cette annonce est en ligne. Toute modification (texte ou photos) la renverra en modération : elle sera
            masquée jusqu’à sa nouvelle validation.
          </p>
        )}

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className={statutBadgeClass(annonce.statut)}>{libellesStatut[annonce.statut]}</span>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Modifier l’annonce</h1>
          </div>
          <Link
            to={`/annonces/${annonce.id}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-primary px-5 font-bold text-primary no-underline transition hover:bg-navy hover:text-white"
          >
            <Eye size={18} aria-hidden="true" />
            Voir l’annonce
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <section
            aria-labelledby="infos-titre"
            className="rounded-3xl border border-border bg-bg p-6 shadow-soft sm:p-8"
          >
            <h2 id="infos-titre" className="mb-6 text-2xl font-bold">
              Informations
            </h2>
            <form onSubmit={handleSubmit(onEnregistrer)}>
              <FormError message={miseAJour.error ? extraireMessageErreur(miseAJour.error) : null} />
              <ChampsAnnonce formulaire={formulaire} />
              {miseAJour.isSuccess && !isDirty && (
                <p role="status" className="mb-4 text-sm font-semibold text-mint-ink">
                  Modifications enregistrées.
                </p>
              )}
              <Button type="submit" disabled={miseAJour.isPending || !isDirty}>
                {miseAJour.isPending ? 'Enregistrement…' : 'Enregistrer les modifications'}
              </Button>
            </form>
          </section>

          <div className="flex flex-col gap-8">
            <section
              aria-labelledby="photos-titre"
              className="h-fit rounded-3xl border border-border bg-bg p-6 shadow-soft sm:p-8"
            >
              <h2 id="photos-titre" className="mb-6 text-2xl font-bold">
                Photos
              </h2>
              <GestionPhotos idAnnonce={annonce.id} photos={annonce.photos} />
            </section>

            <section
              aria-labelledby="disponibilites-titre"
              className="h-fit rounded-3xl border border-border bg-bg p-6 shadow-soft sm:p-8"
            >
              <h2 id="disponibilites-titre" className="mb-2 text-2xl font-bold">
                Disponibilités
              </h2>
              <GestionDisponibilites idAnnonce={annonce.id} />
            </section>
          </div>
        </div>
      </div>
    </Layout>
  )
}
