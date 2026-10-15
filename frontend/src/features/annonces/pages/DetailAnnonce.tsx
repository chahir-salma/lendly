import { useParams } from 'react-router-dom'
import { Layout } from '../../../components/Layout'
import '../annonces.css'
import { useAnnonce } from '../hooks/useAnnonce'

export function DetailAnnonce() {
  const { id } = useParams<{ id: string }>()
  const { data: annonce, isLoading, isError } = useAnnonce(Number(id))

  if (isLoading) {
    return (
      <Layout wide>
        <p>Chargement...</p>
      </Layout>
    )
  }

  if (isError || !annonce) {
    return (
      <Layout wide>
        <p>Annonce introuvable.</p>
      </Layout>
    )
  }

  return (
    <Layout wide>
      <h1>{annonce.titre}</h1>
      <p className="annonce-detail-meta">
        {annonce.ville ? `${annonce.ville} · ` : ''}
        {annonce.categorie.nom}
      </p>

      {annonce.photos.length > 0 && (
        <div className="annonce-photos">
          {annonce.photos.map((photo) => (
            <img key={photo.id} src={photo.url} alt={annonce.titre} />
          ))}
        </div>
      )}

      <p className="annonce-detail-prix">
        {annonce.type_offre === 'pret' ? 'Pret gratuit' : `${annonce.prix_par_jour} / jour`}
      </p>

      <p>{annonce.description}</p>

      {annonce.proprietaire && (
        <p className="annonce-detail-meta">
          Propose par {annonce.proprietaire.prenom} {annonce.proprietaire.nom}
        </p>
      )}
    </Layout>
  )
}
