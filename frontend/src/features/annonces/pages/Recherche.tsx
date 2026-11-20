import { useState } from 'react'
import type { FormEvent } from 'react'
import { ChevronLeft, ChevronRight, LayoutGrid, LocateFixed, MapPin, Search, SearchX, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { iconeCategorie } from '../../../lib/categories'
import { CONTENEUR, VILLES_SUGGEREES } from '../../../lib/miseEnPage'
import type { RechercheAnnoncesPayload, TypeOffre } from '../../../types/annonce'
import { CarteAnnonce } from '../components/CarteAnnonce'
import { useAnnonces } from '../hooks/useAnnonces'
import { useCategories } from '../hooks/useCategories'

const PAR_PAGE = 20

const rayons = [5, 10, 20, 50, 100] as const

const typesOffre: { valeur?: TypeOffre; libelle: string }[] = [
  { libelle: 'Tout' },
  { valeur: 'location', libelle: 'Location' },
  { valeur: 'pret', libelle: 'Prêt gratuit' },
]

function nombreOuIndefini(valeur: string | null): number | undefined {
  return valeur !== null && valeur !== '' && !Number.isNaN(Number(valeur)) ? Number(valeur) : undefined
}

/** L'URL est la source de verite des filtres (partage, retour arriere). */
function filtresDepuisUrl(parametres: URLSearchParams): RechercheAnnoncesPayload {
  const typeOffre = parametres.get('type_offre')

  return {
    ville: parametres.get('ville') || undefined,
    id_categorie: nombreOuIndefini(parametres.get('id_categorie')),
    type_offre: typeOffre === 'location' || typeOffre === 'pret' ? typeOffre : undefined,
    latitude: nombreOuIndefini(parametres.get('latitude')),
    longitude: nombreOuIndefini(parametres.get('longitude')),
    rayon_km: nombreOuIndefini(parametres.get('rayon_km')),
    page: nombreOuIndefini(parametres.get('page')) ?? 1,
    par_page: PAR_PAGE,
  }
}

export function Recherche() {
  const [parametres, setParametres] = useSearchParams()
  const filtres = filtresDepuisUrl(parametres)
  const { data: categories } = useCategories()
  const { data: resultat, isLoading, isFetching } = useAnnonces(filtres)
  const [localisationEnCours, setLocalisationEnCours] = useState(false)
  const [erreurLocalisation, setErreurLocalisation] = useState<string | null>(null)

  const autourDeMoi = filtres.latitude !== undefined && filtres.longitude !== undefined
  const categorieActive = categories?.find((categorie) => categorie.id === filtres.id_categorie)

  /** Met a jour certains filtres dans l'URL et revient a la page 1. */
  const modifierFiltres = (modifications: Record<string, string | number | undefined>) => {
    const suivants = new URLSearchParams(parametres)

    for (const [cle, valeur] of Object.entries(modifications)) {
      if (valeur === undefined || valeur === '') {
        suivants.delete(cle)
      } else {
        suivants.set(cle, String(valeur))
      }
    }

    if (!('page' in modifications)) {
      suivants.delete('page')
    }

    setParametres(suivants)
  }

  const onRechercherVille = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    const ville = String(new FormData(evenement.currentTarget).get('ville') ?? '').trim()
    // Une ville saisie remplace la recherche "autour de moi".
    modifierFiltres({ ville, latitude: undefined, longitude: undefined, rayon_km: undefined })
  }

  const activerAutourDeMoi = () => {
    if (!navigator.geolocation) {
      setErreurLocalisation('La géolocalisation n’est pas disponible sur ce navigateur.')
      return
    }

    setErreurLocalisation(null)
    setLocalisationEnCours(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocalisationEnCours(false)
        modifierFiltres({
          ville: undefined,
          latitude: position.coords.latitude.toFixed(5),
          longitude: position.coords.longitude.toFixed(5),
          rayon_km: filtres.rayon_km ?? 20,
        })
      },
      () => {
        setLocalisationEnCours(false)
        setErreurLocalisation('Position introuvable. Autorisez la localisation ou saisissez une ville.')
      },
    )
  }

  const titre = autourDeMoi
    ? `Autour de vous · ${filtres.rayon_km ?? 20} km`
    : filtres.ville
      ? `Annonces à ${filtres.ville}`
      : 'Toutes les annonces'

  const filtresActifs = Boolean(filtres.ville || filtres.id_categorie || filtres.type_offre || autourDeMoi)

  return (
    <div className="pb-20">
      {/* ---------- Barre de recherche ---------- */}
      <section className="border-b border-border bg-surface">
        <div className={`${CONTENEUR} py-8 sm:py-10`}>
          <form
            key={filtres.ville ?? ''}
            onSubmit={onRechercherVille}
            className="grid gap-2 rounded-3xl border border-border bg-bg p-2 shadow-soft sm:grid-cols-[1fr_auto_auto] sm:rounded-full"
          >
            <label className="flex min-h-14 items-center gap-3 rounded-full px-5">
              <MapPin size={20} className="shrink-0 text-cta" aria-hidden="true" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-xs font-bold text-ink">Où cherchez-vous ?</span>
                <input
                  name="ville"
                  type="text"
                  list="villes-recherche"
                  defaultValue={filtres.ville ?? ''}
                  placeholder={autourDeMoi ? 'Autour de ma position' : 'Saisissez une ville'}
                  autoComplete="address-level2"
                  className="w-full border-none bg-transparent p-0 text-text placeholder:text-text-muted focus:outline-none"
                />
              </span>
            </label>
            <datalist id="villes-recherche">
              {VILLES_SUGGEREES.map((ville) => (
                <option key={ville} value={ville} />
              ))}
            </datalist>

            <button
              type="button"
              onClick={autourDeMoi ? () => modifierFiltres({ latitude: undefined, longitude: undefined, rayon_km: undefined }) : activerAutourDeMoi}
              disabled={localisationEnCours}
              aria-pressed={autourDeMoi}
              className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition disabled:opacity-60 ${
                autourDeMoi ? 'bg-primary-light text-primary' : 'text-ink hover:bg-surface'
              }`}
            >
              <LocateFixed size={18} aria-hidden="true" />
              {localisationEnCours ? 'Localisation…' : autourDeMoi ? 'Autour de moi ✓' : 'Autour de moi'}
            </button>

            <button
              type="submit"
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-cta px-8 font-bold text-white transition hover:bg-cta-hover"
            >
              <Search size={18} aria-hidden="true" />
              Rechercher
            </button>
          </form>

          {erreurLocalisation && (
            <p role="alert" className="mt-3 text-sm text-error">
              {erreurLocalisation}
            </p>
          )}

          {autourDeMoi && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm font-semibold text-ink">Rayon :</span>
              {rayons.map((rayon) => (
                <button
                  key={rayon}
                  type="button"
                  onClick={() => modifierFiltres({ rayon_km: rayon })}
                  aria-pressed={(filtres.rayon_km ?? 20) === rayon}
                  className={`min-h-9 rounded-full px-4 text-sm font-semibold transition ${
                    (filtres.rayon_km ?? 20) === rayon
                      ? 'bg-navy text-white'
                      : 'border border-border bg-bg text-text hover:border-primary'
                  }`}
                >
                  {rayon} km
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------- Categories (barre d'icones) ---------- */}
      <nav aria-label="Catégories" className="sticky top-18 z-20 border-b border-border bg-bg/95 backdrop-blur-md">
        <ul className={`${CONTENEUR} flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
          {[{ id: undefined, nom: 'Tout', icone: null }, ...(categories ?? [])].map((categorie) => {
            const actif = filtres.id_categorie === categorie.id
            const Icone = categorie.id === undefined ? LayoutGrid : iconeCategorie(categorie)

            return (
              <li key={categorie.id ?? 'tout'} className="shrink-0">
                <button
                  type="button"
                  onClick={() => modifierFiltres({ id_categorie: categorie.id })}
                  aria-pressed={actif}
                  className={`flex min-w-20 flex-col items-center gap-1.5 border-b-2 px-4 pt-4 pb-3 text-xs font-semibold transition ${
                    actif
                      ? 'border-navy text-ink'
                      : 'border-transparent text-text-muted hover:border-border hover:text-ink'
                  }`}
                >
                  <Icone size={24} strokeWidth={actif ? 2.2 : 1.7} aria-hidden="true" />
                  {categorie.nom}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* ---------- Resultats ---------- */}
      <section className={`${CONTENEUR} pt-8`}>
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">
              {categorieActive ? `${categorieActive.nom} · ` : ''}
              {titre}
            </h1>
            <p className="mt-1 text-text-muted" aria-live="polite">
              {resultat
                ? `${resultat.meta.total} annonce${resultat.meta.total > 1 ? 's' : ''} disponible${resultat.meta.total > 1 ? 's' : ''}`
                : 'Recherche en cours…'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Type d'offre" className="flex rounded-full bg-surface p-1">
              {typesOffre.map((type) => (
                <button
                  key={type.libelle}
                  type="button"
                  onClick={() => modifierFiltres({ type_offre: type.valeur })}
                  aria-pressed={filtres.type_offre === type.valeur}
                  className={`min-h-10 rounded-full px-4 text-sm font-bold transition ${
                    filtres.type_offre === type.valeur ? 'bg-navy text-white shadow-soft' : 'text-text-muted hover:text-ink'
                  }`}
                >
                  {type.libelle}
                </button>
              ))}
            </div>
            {filtresActifs && (
              <button
                type="button"
                onClick={() => setParametres(new URLSearchParams())}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-text-muted transition hover:text-ink"
              >
                <X size={16} aria-hidden="true" />
                Effacer les filtres
              </button>
            )}
          </div>
        </div>

        {isLoading && (
          <ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5" aria-hidden="true">
            {Array.from({ length: 10 }, (_, index) => (
              <li key={index}>
                <div className="aspect-[4/3] animate-pulse rounded-2xl bg-surface" />
                <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-surface" />
                <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-surface" />
              </li>
            ))}
          </ul>
        )}

        {resultat && resultat.data.length === 0 && (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-border px-6 py-20 text-center">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary">
              <SearchX size={30} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-bold">Aucune annonce trouvée</h2>
            <p className="mt-2 max-w-md text-text-muted">
              Essayez une autre ville, élargissez le rayon ou retirez un filtre.
            </p>
            {filtresActifs && (
              <button
                type="button"
                onClick={() => setParametres(new URLSearchParams())}
                className="mt-6 inline-flex min-h-12 items-center rounded-full bg-navy px-6 font-bold text-white transition hover:bg-primary-hover"
              >
                Voir toutes les annonces
              </button>
            )}
          </div>
        )}

        {resultat && resultat.data.length > 0 && (
          <ul
            className={`grid grid-cols-1 gap-x-6 gap-y-10 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 ${
              isFetching ? 'opacity-60' : ''
            }`}
          >
            {resultat.data.map((annonce) => (
              <li key={annonce.id}>
                <CarteAnnonce annonce={annonce} />
              </li>
            ))}
          </ul>
        )}

        {resultat && resultat.meta.last_page > 1 && (
          <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-4">
            <button
              type="button"
              disabled={resultat.meta.current_page <= 1}
              onClick={() => modifierFiltres({ page: resultat.meta.current_page - 1 })}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border transition hover:border-primary disabled:opacity-40"
            >
              <ChevronLeft size={18} aria-hidden="true" />
              <span className="sr-only">Page précédente</span>
            </button>
            <span className="text-sm font-semibold text-ink">
              Page {resultat.meta.current_page} sur {resultat.meta.last_page}
            </span>
            <button
              type="button"
              disabled={resultat.meta.current_page >= resultat.meta.last_page}
              onClick={() => modifierFiltres({ page: resultat.meta.current_page + 1 })}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border transition hover:border-primary disabled:opacity-40"
            >
              <ChevronRight size={18} aria-hidden="true" />
              <span className="sr-only">Page suivante</span>
            </button>
          </nav>
        )}
      </section>
    </div>
  )
}
