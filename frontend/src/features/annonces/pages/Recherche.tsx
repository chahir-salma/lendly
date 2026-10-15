import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { Layout } from '../../../components/Layout'
import type { RechercheAnnoncesPayload, TypeOffre } from '../../../types/annonce'
import '../annonces.css'
import { useAnnonces } from '../hooks/useAnnonces'
import { useCategories } from '../hooks/useCategories'

export function Recherche() {
  const [parametres] = useSearchParams()
  const [filtres, setFiltres] = useState<RechercheAnnoncesPayload>({
    ville: parametres.get('ville') ?? undefined,
  })
  const [page, setPage] = useState(1)
  const { data: categories } = useCategories()
  const { data: resultat, isLoading } = useAnnonces({ ...filtres, page })

  const onSubmit = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    const formulaire = new FormData(evenement.currentTarget)
    const idCategorie = formulaire.get('id_categorie')
    const typeOffre = formulaire.get('type_offre')
    const ville = formulaire.get('ville')

    setPage(1)
    setFiltres((precedent) => ({
      latitude: precedent.latitude,
      longitude: precedent.longitude,
      rayon_km: precedent.rayon_km,
      id_categorie: idCategorie ? Number(idCategorie) : undefined,
      type_offre: typeOffre ? (typeOffre as TypeOffre) : undefined,
      ville: ville ? String(ville) : undefined,
    }))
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

  return (
    <Layout wide>
      <h1>Rechercher une annonce</h1>
      <form onSubmit={onSubmit} className="recherche-filtres">
        <input name="ville" type="text" placeholder="Ville" defaultValue={filtres.ville ?? ''} />
        <select name="id_categorie" defaultValue="">
          <option value="">Toutes les categories</option>
          {categories?.map((categorie) => (
            <option key={categorie.id} value={categorie.id}>
              {categorie.nom}
            </option>
          ))}
        </select>
        <select name="type_offre" defaultValue="">
          <option value="">Location et pret</option>
          <option value="location">Location</option>
          <option value="pret">Pret</option>
        </select>
        <Button type="submit">Rechercher</Button>
        <Button type="button" variant="secondary" onClick={utiliserMaPosition}>
          📍 Pres de moi
        </Button>
      </form>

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
    </Layout>
  )
}
