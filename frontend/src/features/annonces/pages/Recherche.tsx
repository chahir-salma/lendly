import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Layout } from '../../../components/Layout'
import type { RechercheAnnoncesPayload, TypeOffre } from '../../../types/annonce'
import '../annonces.css'
import { useAnnonces } from '../hooks/useAnnonces'
import { useCategories } from '../hooks/useCategories'

function classeFiltre(actif: boolean): string {
  return actif ? 'filtre-option filtre-option-actif' : 'filtre-option'
}

const pastels = ['mint', 'peach', 'butter', 'sky'] as const

function pastelCategorie(idCategorie: number): (typeof pastels)[number] {
  return pastels[idCategorie % pastels.length]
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
      <h1>Rechercher une annonce</h1>

      <form onSubmit={onRechercherVille} className="recherche-barre">
        <input name="ville" type="text" placeholder="Ville" defaultValue={filtres.ville ?? ''} />
        <Button type="submit">Rechercher</Button>
        {filtres.latitude ? (
          <Button type="button" variant="secondary" onClick={effacerPosition}>
            Pres de moi (actif)
          </Button>
        ) : (
          <Button type="button" variant="secondary" onClick={utiliserMaPosition}>
            Pres de moi
          </Button>
        )}
      </form>

      <div className="recherche-layout">
        <details className="recherche-filtres-panel card" open>
          <summary>Filtres</summary>
          <div className="recherche-filtres-contenu">
            <div className="filtre-groupe">
              <h3>Categorie</h3>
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

            <div className="filtre-groupe">
              <h3>Type d'offre</h3>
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
              <div className="filtre-groupe">
                <h3>Rayon de recherche</h3>
                <select
                  className="champ-input"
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

        <div className="recherche-resultats">
          {isLoading && <p>Chargement...</p>}

          {resultat && resultat.data.length === 0 && <p>Aucune annonce trouvee.</p>}

          {resultat && resultat.data.length > 0 && (
            <p className="annonces-compteur">{resultat.meta.total} annonce(s) trouvee(s)</p>
          )}

          <ul className="annonces-liste">
            {resultat?.data.map((annonce) => (
              <li key={annonce.id} className="annonce-carte">
                <Link to={`/annonces/${annonce.id}`}>
                  <div className="annonce-carte-image">
                    {annonce.photos[0] && <img src={annonce.photos[0].url} alt={annonce.titre} />}
                  </div>
                  <div className="annonce-carte-corps">
                    <span className={`badge-pastel badge-${pastelCategorie(annonce.categorie.id)} annonce-carte-badge`}>
                      {annonce.categorie.nom}
                    </span>
                    <h3>{annonce.titre}</h3>
                    <p className="annonce-carte-lieu">{annonce.ville ?? annonce.categorie.nom}</p>
                    {annonce.distance_km !== null && (
                      <p className="annonce-carte-distance">{annonce.distance_km.toFixed(1)} km</p>
                    )}
                    <p className="annonce-carte-prix">
                      {annonce.type_offre === 'pret' ? 'Pret gratuit' : `${annonce.prix_par_jour} / jour`}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {resultat && resultat.meta.last_page > 1 && (
            <div className="pagination">
              <Button type="button" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Precedent
              </Button>
              <span>
                Page {resultat.meta.current_page} / {resultat.meta.last_page}
              </span>
              <Button
                type="button"
                variant="secondary"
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
