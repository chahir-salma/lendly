import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Layout } from '../../../components/Layout'
import { formaterPrix } from '../../../lib/prix'
import type { RechercheAnnoncesPayload, TypeOffre } from '../../../types/annonce'
import { useAnnonces } from '../hooks/useAnnonces'
import { useCategories } from '../hooks/useCategories'

function classeFiltre(actif: boolean): string {
  return actif
    ? 'block w-full rounded-lg bg-primary-light px-2 py-2 text-left text-sm font-bold text-primary-hover'
    : 'block w-full rounded-lg px-2 py-2 text-left text-sm text-text hover:bg-surface'
}

function filtresDepuisUrl(parametres: URLSearchParams): RechercheAnnoncesPayload {
  return {
    ville: parametres.get('ville') ?? undefined,
    id_categorie: parametres.get('id_categorie') ? Number(parametres.get('id_categorie')) : undefined,
  }
}

export function Recherche() {
  const [parametres] = useSearchParams()
  const [filtres, setFiltres] = useState<RechercheAnnoncesPayload>(() => filtresDepuisUrl(parametres))
  const [page, setPage] = useState(1)

  // L'URL peut changer sans remonter la page (ex. categorie choisie dans
  // le menu de la navbar depuis /annonces) : on resynchronise les filtres.
  const cleUrl = parametres.toString()
  const [cleUrlPrecedente, setCleUrlPrecedente] = useState(cleUrl)
  if (cleUrl !== cleUrlPrecedente) {
    setCleUrlPrecedente(cleUrl)
    setFiltres(filtresDepuisUrl(parametres))
    setPage(1)
  }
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
      <h1 className="mb-6 text-3xl font-bold">Rechercher une annonce</h1>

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
                    {annonce.type_offre === 'pret' && (
                      <span className="absolute top-3 left-3 rounded-full bg-bg px-3 py-1 text-xs font-bold text-primary shadow-soft">
                        Gratuit
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="mb-1 text-xs font-semibold tracking-wide text-text-muted uppercase">
                      {annonce.categorie.nom}
                    </p>
                    <h3 className="mb-1 text-base font-bold">{annonce.titre}</h3>
                    <p className="text-sm text-text-muted">
                      {annonce.ville ?? 'Ville non precisee'}
                      {annonce.distance_km !== null && ` · ${annonce.distance_km.toFixed(1)} km`}
                    </p>
                    <p className="mt-2 font-bold text-primary">{formaterPrix(annonce)}</p>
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
