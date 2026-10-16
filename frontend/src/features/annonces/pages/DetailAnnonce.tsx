import { Link, useParams } from 'react-router-dom'
import { Layout } from '../../../components/Layout'
import { formaterPrix } from '../../../lib/prix'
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

  const [photoPrincipale, ...autresPhotos] = annonce.photos

  return (
    <Layout wide>
      <Link
        to="/annonces"
        className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-text-muted no-underline hover:text-primary"
      >
        ← Retour aux annonces
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-3 overflow-hidden rounded-2xl bg-surface">
            {photoPrincipale ? (
              <img
                src={photoPrincipale.url}
                alt={annonce.titre}
                className="aspect-4/3 w-full object-cover sm:aspect-16/9"
              />
            ) : (
              <div className="flex aspect-4/3 items-center justify-center text-text-muted sm:aspect-16/9">
                Pas de photo
              </div>
            )}
          </div>

          {autresPhotos.length > 0 && (
            <div className="mb-8 flex gap-2 overflow-x-auto">
              {autresPhotos.map((photo) => (
                <img
                  key={photo.id}
                  src={photo.url}
                  alt={annonce.titre}
                  className="h-20 w-28 shrink-0 rounded-xl object-cover"
                />
              ))}
            </div>
          )}

          <p className="mb-1 text-xs font-semibold tracking-wide text-text-muted uppercase">
            {annonce.categorie.nom}
          </p>
          <h1 className="mb-2 text-3xl font-bold">{annonce.titre}</h1>
          <p className="mb-6 text-text-muted">{annonce.ville ?? 'Ville non precisee'}</p>

          <h2 className="mb-2 text-lg font-bold">Description</h2>
          <p className="leading-relaxed text-text">{annonce.description}</p>
        </div>

        <aside className="h-fit rounded-2xl border border-border bg-bg p-6 shadow-soft-lg lg:sticky lg:top-24">
          <p className="mb-1 text-2xl font-bold text-primary">{formaterPrix(annonce)}</p>
          <p className="mb-5 text-sm text-text-muted">
            {annonce.type_offre === 'pret' ? 'Pret gratuit entre particuliers' : 'Prix par jour de location'}
          </p>

          {annonce.proprietaire && (
            <div className="flex items-center gap-3 border-t border-border pt-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary-hover">
                {annonce.proprietaire.prenom[0]}
                {annonce.proprietaire.nom[0]}
              </div>
              <p className="m-0 text-sm text-text-muted">
                Propose par{' '}
                <span className="font-semibold text-text">
                  {annonce.proprietaire.prenom} {annonce.proprietaire.nom}
                </span>
              </p>
            </div>
          )}
        </aside>
      </div>
    </Layout>
  )
}
