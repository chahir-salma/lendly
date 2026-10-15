import { Link } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Layout } from '../../../components/Layout'
import '../annonces.css'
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
      <h1>Mes annonces</h1>
      <p>
        <Link to="/annonces/creer" className="btn btn-primary btn-inline">
          Creer une annonce
        </Link>
      </p>

      {isLoading && <p>Chargement...</p>}
      {!isLoading && annonces?.length === 0 && <p>Vous n'avez pas encore d'annonce.</p>}

      <ul className="annonces-liste">
        {annonces?.map((annonce) => (
          <li key={annonce.id} className="annonce-carte card">
            <Link to={`/annonces/${annonce.id}`}>
              <div className="annonce-carte-image">
                {annonce.photos[0] ? (
                  <img src={annonce.photos[0].url} alt={annonce.titre} />
                ) : (
                  <div className="annonce-carte-image-vide" aria-hidden="true">
                    🏷️
                  </div>
                )}
              </div>
              <div className="annonce-carte-corps">
                <h3>{annonce.titre}</h3>
                <p className="annonce-carte-lieu">{libellesStatut[annonce.statut] ?? annonce.statut}</p>
              </div>
            </Link>
            <div className="annonce-carte-footer">
              <Button type="button" variant="secondary" disabled={isPending} onClick={() => supprimer(annonce.id)}>
                Supprimer
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Layout>
  )
}
