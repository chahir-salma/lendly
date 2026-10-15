import { Link } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Layout } from '../../../components/Layout'
import { pastelBadgeClass } from '../../../lib/pastels'
import type { Pastel } from '../../../lib/pastels'
import { useDeleteAnnonce } from '../hooks/useDeleteAnnonce'
import { useMesAnnonces } from '../hooks/useMesAnnonces'

const libellesStatut: Record<string, string> = {
  brouillon: 'Brouillon',
  en_moderation: 'En moderation',
  publiee: 'Publiee',
  refusee: 'Refusee',
  archivee: 'Archivee',
}

const pastelStatut: Record<string, Pastel> = {
  brouillon: 'sky',
  en_moderation: 'butter',
  publiee: 'mint',
  refusee: 'peach',
  archivee: 'sky',
}

export function MesAnnonces() {
  const { data: annonces, isLoading } = useMesAnnonces()
  const { mutate: supprimer, isPending } = useDeleteAnnonce()

  return (
    <Layout wide>
      <h1 className="text-2xl">Mes annonces</h1>
      <p className="mb-6">
        <Link
          to="/annonces/creer"
          className="inline-flex min-h-11 w-auto items-center justify-center rounded-full bg-primary px-6 font-bold text-white no-underline transition hover:bg-primary-hover"
        >
          Creer une annonce
        </Link>
      </p>

      {isLoading && <p>Chargement...</p>}
      {!isLoading && annonces?.length === 0 && <p>Vous n'avez pas encore d'annonce.</p>}

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {annonces?.map((annonce) => (
          <li key={annonce.id} className="overflow-hidden rounded-2xl shadow-soft transition hover:-translate-y-0.5 hover:shadow-soft-lg">
            <Link to={`/annonces/${annonce.id}`} className="block text-text no-underline">
              <div className="aspect-4/3 bg-surface">
                {annonce.photos[0] && (
                  <img src={annonce.photos[0].url} alt={annonce.titre} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="p-3">
                <span className={pastelBadgeClass(pastelStatut[annonce.statut] ?? 'sky', 'mb-2')}>
                  {libellesStatut[annonce.statut] ?? annonce.statut}
                </span>
                <h3 className="mb-0.5 text-base">{annonce.titre}</h3>
              </div>
            </Link>
            <div className="px-3 pb-3">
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
