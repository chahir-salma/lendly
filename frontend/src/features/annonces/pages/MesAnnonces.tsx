import { Link } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Layout } from '../../../components/Layout'
import { statutBadgeClass } from '../../../lib/pastels'
import { formaterPrix } from '../../../lib/prix'
import { useDeleteAnnonce } from '../hooks/useDeleteAnnonce'
import { useMesAnnonces } from '../hooks/useMesAnnonces'

const libellesStatut: Record<string, string> = {
  brouillon: 'Brouillon',
  en_moderation: 'En moderation',
  publiee: 'Publiee',
  refusee: 'Refusee',
  archivee: 'Archivee',
}

export function MesAnnonces() {
  const { data: annonces, isLoading } = useMesAnnonces()
  const { mutate: supprimer, isPending } = useDeleteAnnonce()

  return (
    <Layout wide>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Mes annonces</h1>
        <Link
          to="/annonces/creer"
          className="inline-flex min-h-11 w-auto items-center justify-center rounded-full bg-primary px-6 font-bold text-white no-underline transition hover:bg-primary-hover"
        >
          Creer une annonce
        </Link>
      </div>

      {isLoading && <p>Chargement...</p>}
      {!isLoading && annonces?.length === 0 && <p>Vous n'avez pas encore d'annonce.</p>}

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
                    src={annonce.photos[0].url}
                    alt={annonce.titre}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-text-muted">
                    Pas de photo
                  </div>
                )}
                <span className={statutBadgeClass(annonce.statut, 'absolute top-3 left-3 shadow-soft')}>
                  {libellesStatut[annonce.statut] ?? annonce.statut}
                </span>
              </div>
              <div className="p-4">
                <h3 className="mb-1 text-base font-bold">{annonce.titre}</h3>
                <p className="font-bold text-primary">{formaterPrix(annonce)}</p>
              </div>
            </Link>
            <div className="px-4 pb-4">
              <Button type="button" variant="secondary" fullWidth={false} disabled={isPending} onClick={() => supprimer(annonce.id)}>
                Supprimer
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Layout>
  )
}
