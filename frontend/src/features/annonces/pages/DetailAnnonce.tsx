import { useParams } from 'react-router-dom'
import { Layout } from '../../../components/Layout'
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
      <h1 className="text-2xl">{annonce.titre}</h1>
      <p className="mb-4 text-text-muted">
        {annonce.ville ? `${annonce.ville} · ` : ''}
        {annonce.categorie.nom}
      </p>

      {annonce.photos.length > 0 && (
        <div className="mb-4 flex gap-2 overflow-x-auto rounded-2xl">
          {annonce.photos.map((photo) => (
            <img
              key={photo.id}
              src={photo.url}
              alt={annonce.titre}
              className="h-80 shrink-0 rounded-2xl object-cover"
            />
          ))}
        </div>
      )}

      <p className="text-xl font-bold text-primary">
        {annonce.type_offre === 'pret' ? 'Pret gratuit' : `${annonce.prix_par_jour} / jour`}
      </p>

      <p className="mt-4">{annonce.description}</p>

      {annonce.proprietaire && (
        <p className="mt-4 text-text-muted">
          Propose par {annonce.proprietaire.prenom} {annonce.proprietaire.nom}
        </p>
      )}
    </Layout>
  )
}
