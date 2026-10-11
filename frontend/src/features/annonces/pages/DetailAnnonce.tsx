import { useParams } from 'react-router-dom'
import { Layout } from '../../../components/Layout'
import '../annonces.css'
import { useAnnonce } from '../hooks/useAnnonce'

export function DetailAnnonce() {
  const { id } = useParams<{ id: string }>()
  const { data: annonce, isLoading, isError } = useAnnonce(Number(id))

  if (isLoading) {
    return (
      <Layout>
        <p>Chargement...</p>
      </Layout>
    )
  }

  if (isError || !annonce) {
    return (
      <Layout>
        <p>Annonce introuvable.</p>
      </Layout>
    )
  }

  return (
    <Layout>
      <h1>{annonce.titre}</h1>

      {annonce.photos.length > 0 && (
        <div className="annonce-photos">
          {annonce.photos.map((photo) => (
            <img key={photo.id} src={photo.url} alt={annonce.titre} />
          ))}
        </div>
      )}

      <p>{annonce.description}</p>
      <p>{annonce.type_offre === 'pret' ? 'Pret gratuit' : `${annonce.prix_par_jour} par jour`}</p>
      {annonce.ville && <p>{annonce.ville}</p>}
      <p>Categorie : {annonce.categorie.nom}</p>
      {annonce.proprietaire && (
        <p>
          Propose par {annonce.proprietaire.prenom} {annonce.proprietaire.nom}
        </p>
      )}
    </Layout>
  )
}
