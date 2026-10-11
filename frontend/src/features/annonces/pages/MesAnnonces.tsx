import { Link } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Layout } from '../../../components/Layout'
import '../annonces.css'
import { useDeleteAnnonce } from '../hooks/useDeleteAnnonce'
import { useMesAnnonces } from '../hooks/useMesAnnonces'

export function MesAnnonces() {
  const { data: annonces, isLoading } = useMesAnnonces()
  const { mutate: supprimer, isPending } = useDeleteAnnonce()

  return (
    <Layout>
      <h1>Mes annonces</h1>
      <p>
        <Link to="/annonces/creer" className="btn btn-primary">
          Creer une annonce
        </Link>
      </p>

      {isLoading && <p>Chargement...</p>}
      {!isLoading && annonces?.length === 0 && <p>Vous n'avez pas encore d'annonce.</p>}

      <ul className="annonces-liste">
        {annonces?.map((annonce) => (
          <li key={annonce.id} className="annonce-carte">
            <Link to={`/annonces/${annonce.id}`}>
              <h3>{annonce.titre}</h3>
              <p>Statut : {annonce.statut}</p>
            </Link>
            <Button
              type="button"
              variant="secondary"
              disabled={isPending}
              onClick={() => supprimer(annonce.id)}
            >
              Supprimer
            </Button>
          </li>
        ))}
      </ul>
    </Layout>
  )
}
