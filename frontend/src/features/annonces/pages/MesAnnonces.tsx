import { Megaphone, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { extraireMessageErreur } from '../../../lib/erreurs'
import { Layout } from '../../../components/Layout'
import { EmptyState, ErrorState, SqueletteGrilleAnnonces, classesBouton } from '../../../components/ui'
import { statutBadgeClass } from '../../../lib/pastels'
import { formaterPrix } from '../../../lib/prix'
import { useDeleteAnnonce } from '../hooks/useDeleteAnnonce'
import { useMesAnnonces } from '../hooks/useMesAnnonces'
import { libellesStatut } from '../lib/statuts'

export function MesAnnonces() {
  const { data: annonces, isLoading, isError, error: erreurChargement, refetch, isFetching } = useMesAnnonces()
  const { mutate: supprimer, isPending, error } = useDeleteAnnonce()
  const [information, setInformation] = useState<string | null>(null)

  const onSupprimer = (id: number, titre: string) => {
    const confirmation = `Supprimer l’annonce « ${titre} » ?

Si elle a déjà des réservations ou des messages, elle sera archivée (retirée du site) au lieu d’être supprimée.`
    if (window.confirm(confirmation)) {
      setInformation(null)
      supprimer(id, {
        onSuccess: (resultat) => setInformation(resultat.archivee ? resultat.message : 'Annonce supprimée.'),
      })
    }
  }

  return (
    <Layout wide>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Mes annonces</h1>
        <Link
          to="/annonces/creer"
          className="inline-flex min-h-11 w-auto items-center justify-center rounded-full bg-cta px-6 font-bold text-white no-underline transition hover:bg-cta-hover"
        >
          Publier un objet
        </Link>
      </div>

      {information && (
        <p role="status" className="mb-6 rounded-2xl bg-sky px-5 py-4 text-sm font-semibold text-sky-ink">
          {information}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-6 rounded-2xl bg-error-bg px-5 py-4 text-sm font-semibold text-error">
          {extraireMessageErreur(error)}
        </p>
      )}

      {isLoading && <SqueletteGrilleAnnonces nombre={3} />}
      {isError && (
        <ErrorState
          titre="Impossible de charger vos annonces"
          erreur={erreurChargement}
          onReessayer={() => refetch()}
          enCours={isFetching}
        />
      )}
      {annonces?.length === 0 && (
        <EmptyState
          icone={<Megaphone size={32} aria-hidden="true" />}
          titre="Vous n’avez pas encore d’annonce"
          description="Mettez en location un objet qui dort dans un placard : publiez votre première annonce en quelques minutes."
          action={
            <Link to="/annonces/creer" className={classesBouton()}>
              Publier un objet
            </Link>
          }
        />
      )}

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {annonces?.map((annonce) => (
          <li
            key={annonce.id}
            className="group overflow-hidden rounded-2xl border border-border bg-bg transition hover:shadow-soft-lg"
          >
            <Link to={`/annonces/${annonce.id}`} className="block text-text no-underline">
              <div className="relative aspect-4/3 overflow-hidden bg-surface">
                {annonce.photos[0] ? (
                  <img
                    src={(annonce.photos.find((p) => p.est_principale) ?? annonce.photos[0]).url_miniature}
                    alt={annonce.titre}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-text-muted">
                    Pas de photo
                  </div>
                )}
                <span className={statutBadgeClass(annonce.statut, 'absolute top-3 left-3 shadow-soft')}>
                  {libellesStatut[annonce.statut]}
                </span>
              </div>
              <div className="p-4">
                <h3 className="mb-1 text-base font-bold">{annonce.titre}</h3>
                <p className="font-bold text-primary">{formaterPrix(annonce)}</p>
              </div>
            </Link>
            <div className="flex gap-2 px-4 pb-4">
              <Link
                to={`/annonces/${annonce.id}/modifier`}
                className={`${classesBouton({ variante: 'navy', taille: 'sm' })} flex-1`}
              >
                <Pencil size={16} aria-hidden="true" />
                Modifier
              </Link>
              <button
                type="button"
                disabled={isPending}
                onClick={() => onSupprimer(annonce.id, annonce.titre)}
                className={classesBouton({ variante: 'danger', taille: 'sm' })}
              >
                <Trash2 size={16} aria-hidden="true" />
                Supprimer
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Layout>
  )
}
