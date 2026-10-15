import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Layout } from '../../../components/Layout'
import { pastelBadgeClass, pastelForId } from '../../../lib/pastels'
import type { RechercheAnnoncesPayload, TypeOffre } from '../../../types/annonce'
import { useAnnonces } from '../hooks/useAnnonces'
import { useCategories } from '../hooks/useCategories'

function classeFiltre(actif: boolean): string {
  return actif
    ? 'block w-full rounded-lg bg-mint px-2 py-2 text-left text-sm font-bold text-mint-ink'
    : 'block w-full rounded-lg px-2 py-2 text-left text-sm text-text hover:bg-surface'
}

export function Recherche() {
  const [parametres] = useSearchParams()
  const [filtres, setFiltres] = useState<RechercheAnnoncesPayload>({
    ville: parametres.get('ville') ?? undefined,
    id_categorie: parametres.get('id_categorie') ? Number(parametres.get('id_categorie')) : undefined,
  })
  const [page, setPage] = useState(1)
  const { data: categories } = useCategories()
  const { data: resultat, isLoading } = useAnnonces({ ...filtres, page })

  const onRechercherVille = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    const ville = new FormData(evenement.currentTarget).get('ville')
    setPage(1)
    setFiltres((precedent) => ({ ...precedent, ville: ville ? String(ville) : undefined }))
  }

  const onChoisirCategorie = (idCategorie?: number) => {
    setPage(1)
    setFiltres((precedent) => ({ ...precedent, id_categorie: idCategorie }))
  }

  const onChoisirType = (typeOffre?: TypeOffre) => {
    setPage(1)
    setFiltres((precedent) => ({ ...precedent, type_offre: typeOffre }))
  }

  const utiliserMaPosition = () => {
    if (!navigator.geolocation) {
      return
    }

    navigator.geolocation.getCurrentPosition((position) => {
      setPage(1)
      setFiltres((precedent) => ({
        ...precedent,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        rayon_km: precedent.rayon_km ?? 20,
      }))
    })
  }

  const effacerPosition = () => {
    setPage(1)
    setFiltres((precedent) => ({ ...precedent, latitude: undefined, longitude: undefined, rayon_km: undefined }))
  }

  return (
    <Layout wide>
      <h1 className="mb-6 text-2xl">Rechercher une annonce</h1>

      <form
        onSubmit={onRechercherVille}
        className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-3"
      >
        <input
          name="ville"
          type="text"
          placeholder="Ville"
          defaultValue={filtres.ville ?? ''}
          className="min-h-11 min-w-40 flex-1 rounded-xl border border-border bg-bg px-3 text-text"
        />
        <Button type="submit" fullWidth={false}>
          Rechercher
        </Button>
        {filtres.latitude ? (
          <Button type="button" variant="secondary" fullWidth={false} onClick={effacerPosition}>
            Pres de moi (actif)
          </Button>
        ) : (
          <Button type="button" variant="secondary" fullWidth={false} onClick={utiliserMaPosition}>
            Pres de moi
          </Button>
        )}
      </form>

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[260px_1fr]">
        <details className="rounded-2xl border border-border bg-bg p-4 shadow-soft" open>
          <summary className="cursor-pointer list-none text-sm font-bold">Filtres</summary>
          <div className="mt-4 flex flex-col gap-6">
            <div className="flex flex-col gap-0.5">
              <h3 className="mb-2 text-xs font-semibold tracking-wide text-text-muted uppercase">Categorie</h3>
              <button
                type="button"
                className={classeFiltre(!filtres.id_categorie)}
                onClick={() => onChoisirCategorie(undefined)}
              >
                Toutes les categories
              </button>
              {categories?.map((categorie) => (
                <button
                  key={categorie.id}
                  type="button"
                  className={classeFiltre(filtres.id_categorie === categorie.id)}
                  onClick={() => onChoisirCategorie(categorie.id)}
                >
                  {categorie.nom}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-0.5">
              <h3 className="mb-2 text-xs font-semibold tracking-wide text-text-muted uppercase">Type d'offre</h3>
              <button type="button" className={classeFiltre(!filtres.type_offre)} onClick={() => onChoisirType(undefined)}>
                Toutes
              </button>
              <button
                type="button"
                className={classeFiltre(filtres.type_offre === 'location')}
                onClick={() => onChoisirType('location')}
              >
                Location
              </button>
              <button
                type="button"
                className={classeFiltre(filtres.type_offre === 'pret')}
                onClick={() => onChoisirType('pret')}
              >
                Pret
              </button>
            </div>

            {filtres.latitude !== undefined && (
              <div className="flex flex-col gap-0.5">
                <h3 className="mb-2 text-xs font-semibold tracking-wide text-text-muted uppercase">
                  Rayon de recherche
                </h3>
                <select
                  className="min-h-11 rounded-xl border border-border bg-bg px-3 text-text"
                  value={filtres.rayon_km ?? 20}
                  onChange={(evenement) => {
                    setPage(1)
                    setFiltres((precedent) => ({ ...precedent, rayon_km: Number(evenement.target.value) }))
                  }}
                >
                  <option value={5}>5 km</option>
                  <option value={20}>20 km</option>
                  <option value={50}>50 km</option>
                  <option value={100}>100 km</option>
                </select>
              </div>
            )}
          </div>
        </details>

        <div>
          {isLoading && <p>Chargement...</p>}

          {resultat && resultat.data.length === 0 && <p>Aucune annonce trouvee.</p>}

          {resultat && resultat.data.length > 0 && (
            <p className="mb-4 text-text-muted">{resultat.meta.total} annonce(s) trouvee(s)</p>
          )}

          <ul className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {resultat?.data.map((annonce) => (
              <li
                key={annonce.id}
                className="overflow-hidden rounded-2xl shadow-soft transition hover:-translate-y-0.5 hover:shadow-soft-lg"
              >
                <Link to={`/annonces/${annonce.id}`} className="block text-text no-underline">
                  <div className="aspect-4/3 bg-surface">
                    {annonce.photos[0] && (
                      <img src={annonce.photos[0].url} alt={annonce.titre} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="p-3">
                    <span className={pastelBadgeClass(pastelForId(annonce.categorie.id), 'mb-2')}>
                      {annonce.categorie.nom}
                    </span>
                    <h3 className="mb-0.5 text-base">{annonce.titre}</h3>
                    <p className="text-sm text-text-muted">{annonce.ville ?? annonce.categorie.nom}</p>
                    {annonce.distance_km !== null && (
                      <p className="mt-0.5 text-xs text-text-muted">{annonce.distance_km.toFixed(1)} km</p>
                    )}
                    <p className="mt-1 font-bold">
                      {annonce.type_offre === 'pret' ? 'Pret gratuit' : `${annonce.prix_par_jour} / jour`}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {resultat && resultat.meta.last_page > 1 && (
            <div className="flex items-center justify-center gap-3">
              <Button
                type="button"
                variant="secondary"
                fullWidth={false}
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Precedent
              </Button>
              <span>
                Page {resultat.meta.current_page} / {resultat.meta.last_page}
              </span>
              <Button
                type="button"
                variant="secondary"
                fullWidth={false}
                disabled={page >= resultat.meta.last_page}
                onClick={() => setPage((p) => p + 1)}
              >
                Suivant
              </Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
