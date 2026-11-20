import { createElement, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Gift,
  LayoutGrid,
  LocateFixed,
  MapPin,
  Search,
  SearchX,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { EnTetePage } from '../../../components/EnTetePage'
import { useSecteurs } from '../../../hooks/useSecteurs'
import { iconeCategorie } from '../../../lib/categories'
import { CONTENEUR, VILLES_SUGGEREES } from '../../../lib/miseEnPage'
import type { RechercheAnnoncesPayload, TypeOffre } from '../../../types/annonce'
import type { Categorie } from '../../../types/categorie'
import type { SecteurActivite } from '../../../types/secteur'
import { CarteAnnonce } from '../components/CarteAnnonce'
import { useAnnonces } from '../hooks/useAnnonces'
import { useCategories } from '../hooks/useCategories'

const PAR_PAGE = 20
const RAYON_PAR_DEFAUT = 20
const rayons = [5, 10, 20, 50, 100] as const

const typesOffre: { valeur?: TypeOffre; libelle: string; icone: typeof LayoutGrid }[] = [
  { libelle: 'Tout', icone: LayoutGrid },
  { valeur: 'location', libelle: 'Location', icone: Tag },
  { valeur: 'pret', libelle: 'Prêt gratuit', icone: Gift },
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
    id_secteur: nombreOuIndefini(parametres.get('id_secteur')),
    type_offre: typeOffre === 'location' || typeOffre === 'pret' ? typeOffre : undefined,
    latitude: nombreOuIndefini(parametres.get('latitude')),
    longitude: nombreOuIndefini(parametres.get('longitude')),
    rayon_km: nombreOuIndefini(parametres.get('rayon_km')),
    page: nombreOuIndefini(parametres.get('page')) ?? 1,
    par_page: PAR_PAGE,
  }
}

const classeTitreFiltre = 'mb-3 text-xs font-bold tracking-[0.14em] text-text-muted uppercase'

function classeOption(actif: boolean): string {
  return `flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition ${
    actif ? 'bg-navy text-white' : 'text-text hover:bg-surface'
  }`
}

function classePastille(actif: boolean): string {
  return `min-h-9 rounded-full px-3.5 text-sm font-semibold transition ${
    actif ? 'bg-navy text-white' : 'border border-border bg-bg text-text hover:border-primary'
  }`
}

interface PanneauFiltresProps {
  filtres: RechercheAnnoncesPayload
  categories: Categorie[] | undefined
  secteurs: SecteurActivite[] | undefined
  autourDeMoi: boolean
  modifierFiltres: (modifications: Record<string, string | number | undefined>) => void
}

function PanneauFiltres({ filtres, categories, secteurs, autourDeMoi, modifierFiltres }: PanneauFiltresProps) {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className={classeTitreFiltre}>Type d’offre</h2>
        <div className="flex flex-col gap-1">
          {typesOffre.map(({ valeur, libelle, icone: Icone }) => (
            <button
              key={libelle}
              type="button"
              onClick={() => modifierFiltres({ type_offre: valeur })}
              aria-pressed={filtres.type_offre === valeur}
              className={classeOption(filtres.type_offre === valeur)}
            >
              <Icone size={18} aria-hidden="true" />
              {libelle}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className={classeTitreFiltre}>Catégories</h2>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => modifierFiltres({ id_categorie: undefined })}
            aria-pressed={filtres.id_categorie === undefined}
            className={classeOption(filtres.id_categorie === undefined)}
          >
            <LayoutGrid size={18} aria-hidden="true" />
            Toutes les catégories
          </button>
          {categories?.map((categorie) => (
            <button
              key={categorie.id}
              type="button"
              onClick={() => modifierFiltres({ id_categorie: categorie.id })}
              aria-pressed={filtres.id_categorie === categorie.id}
              className={classeOption(filtres.id_categorie === categorie.id)}
            >
              {createElement(iconeCategorie(categorie), { size: 18, 'aria-hidden': true })}
              {categorie.nom}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className={classeTitreFiltre}>Professionnels par secteur</h2>
        <select
          aria-label="Secteur d'activité du professionnel"
          value={filtres.id_secteur ?? ''}
          onChange={(evenement) => modifierFiltres({ id_secteur: evenement.target.value || undefined })}
          className="min-h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm font-semibold text-text focus:border-primary focus:ring-4 focus:ring-primary-light focus:outline-none"
        >
          <option value="">Tous les annonceurs</option>
          {secteurs?.map((secteur) => (
            <option key={secteur.id} value={secteur.id}>
              {secteur.nom}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-muted">Affiche les annonces des professionnels de ce secteur.</p>
      </div>

      {autourDeMoi ? (
        <div>
          <h2 className={classeTitreFiltre}>Rayon autour de vous</h2>
          <div className="flex flex-wrap gap-2">
            {rayons.map((rayon) => (
              <button
                key={rayon}
                type="button"
                onClick={() => modifierFiltres({ rayon_km: rayon })}
                aria-pressed={(filtres.rayon_km ?? RAYON_PAR_DEFAUT) === rayon}
                className={classePastille((filtres.rayon_km ?? RAYON_PAR_DEFAUT) === rayon)}
              >
                {rayon} km
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <h2 className={classeTitreFiltre}>Villes populaires</h2>
          <div className="flex flex-wrap gap-2">
            {VILLES_SUGGEREES.slice(0, 6).map((ville) => (
              <button
                key={ville}
                type="button"
                onClick={() => modifierFiltres({ ville: filtres.ville === ville ? undefined : ville })}
                aria-pressed={filtres.ville === ville}
                className={classePastille(filtres.ville === ville)}
              >
                {ville}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function Recherche() {
  const [parametres, setParametres] = useSearchParams()
  const filtres = filtresDepuisUrl(parametres)
  const { data: categories } = useCategories()
  const { data: secteurs } = useSecteurs()
  const { data: resultat, isLoading, isFetching } = useAnnonces(filtres)
  const [localisationEnCours, setLocalisationEnCours] = useState(false)
  const [erreurLocalisation, setErreurLocalisation] = useState<string | null>(null)

  const autourDeMoi = filtres.latitude !== undefined && filtres.longitude !== undefined
  const categorieActive = categories?.find((categorie) => categorie.id === filtres.id_categorie)
  const secteurActif = secteurs?.find((secteur) => secteur.id === filtres.id_secteur)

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

  const quitterAutourDeMoi = { latitude: undefined, longitude: undefined, rayon_km: undefined }

  const onRechercherVille = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    const ville = String(new FormData(evenement.currentTarget).get('ville') ?? '').trim()
    // Une ville saisie remplace la recherche "autour de moi".
    modifierFiltres({ ville, ...quitterAutourDeMoi })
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
          rayon_km: filtres.rayon_km ?? RAYON_PAR_DEFAUT,
        })
      },
      () => {
        setLocalisationEnCours(false)
        setErreurLocalisation('Position introuvable. Autorisez la localisation ou saisissez une ville.')
      },
    )
  }

  const lieu = autourDeMoi
    ? `autour de vous (${filtres.rayon_km ?? RAYON_PAR_DEFAUT} km)`
    : filtres.ville
      ? `à ${filtres.ville}`
      : 'partout au Maroc'

  // Pastilles des filtres actifs, chacune retirable.
  const pastillesActives = [
    filtres.ville && { libelle: filtres.ville, icone: MapPin, retirer: { ville: undefined } },
    autourDeMoi && {
      libelle: `Autour de moi · ${filtres.rayon_km ?? RAYON_PAR_DEFAUT} km`,
      icone: LocateFixed,
      retirer: quitterAutourDeMoi,
    },
    categorieActive && {
      libelle: categorieActive.nom,
      icone: iconeCategorie(categorieActive),
      retirer: { id_categorie: undefined },
    },
    secteurActif && { libelle: `Pros · ${secteurActif.nom}`, icone: Briefcase, retirer: { id_secteur: undefined } },
    filtres.type_offre && {
      libelle: filtres.type_offre === 'pret' ? 'Prêt gratuit' : 'Location',
      icone: filtres.type_offre === 'pret' ? Gift : Tag,
      retirer: { type_offre: undefined },
    },
  ].filter((pastille) => Boolean(pastille)) as {
    libelle: string
    icone: typeof MapPin
    retirer: Record<string, undefined>
  }[]

  const panneau = (
    <PanneauFiltres
      filtres={filtres}
      categories={categories}
      secteurs={secteurs}
      autourDeMoi={autourDeMoi}
      modifierFiltres={modifierFiltres}
    />
  )

  return (
    <div className="pb-20">
      {/* ---------- En-tete + recherche par lieu ---------- */}
      <EnTetePage
        surtitre="Annonces"
        titre={
          <>
            Trouvez l’objet qu’il vous faut, <span className="text-accent">près de chez vous</span>
          </>
        }
      >
        <form
          key={filtres.ville ?? ''}
          onSubmit={onRechercherVille}
          className="mt-8 grid max-w-3xl gap-2 rounded-3xl bg-bg p-2 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] sm:grid-cols-[1fr_auto_auto] sm:rounded-full"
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
            onClick={autourDeMoi ? () => modifierFiltres(quitterAutourDeMoi) : activerAutourDeMoi}
            disabled={localisationEnCours}
            aria-pressed={autourDeMoi}
            className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition disabled:opacity-60 ${
              autourDeMoi ? 'bg-primary-light text-primary' : 'text-ink hover:bg-surface'
            }`}
          >
            <LocateFixed size={18} aria-hidden="true" />
            {localisationEnCours ? 'Localisation…' : 'Autour de moi'}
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
          <p role="alert" className="mt-3 text-sm text-white/85">
            {erreurLocalisation}
          </p>
        )}
      </EnTetePage>

      {/* ---------- Mobile : categories defilables + filtres repliables ---------- */}
      <div className="border-b border-border lg:hidden">
        <ul
          className={`${CONTENEUR} flex [scrollbar-width:none] gap-2 overflow-x-auto py-4 [&::-webkit-scrollbar]:hidden`}
        >
          {[undefined, ...(categories ?? [])].map((categorie) => {
            const actif = filtres.id_categorie === categorie?.id

            return (
              <li key={categorie?.id ?? 'toutes'} className="shrink-0">
                <button
                  type="button"
                  onClick={() => modifierFiltres({ id_categorie: categorie?.id })}
                  aria-pressed={actif}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${
                    actif ? 'bg-navy text-white' : 'border border-border text-text'
                  }`}
                >
                  {createElement(categorie ? iconeCategorie(categorie) : LayoutGrid, { size: 18, 'aria-hidden': true })}
                  {categorie?.nom ?? 'Tout'}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className={`${CONTENEUR} grid gap-10 pt-8 lg:grid-cols-[280px_1fr] lg:pt-12`}>
        {/* ---------- Filtres (bureau) ---------- */}
        <aside aria-label="Filtres" className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl border border-border bg-bg p-6 shadow-soft">
            <p className="mb-6 flex items-center gap-2 font-display text-xl font-bold text-ink">
              <SlidersHorizontal size={20} aria-hidden="true" />
              Filtres
            </p>
            {panneau}
          </div>
        </aside>

        {/* ---------- Resultats ---------- */}
        <section aria-labelledby="resultats-titre">
          <details className="mb-6 rounded-2xl border border-border lg:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 font-bold text-ink [&::-webkit-details-marker]:hidden">
              <SlidersHorizontal size={18} aria-hidden="true" />
              Filtres
            </summary>
            <div className="border-t border-border p-4">{panneau}</div>
          </details>

          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="resultats-titre" className="text-2xl font-bold sm:text-3xl" aria-live="polite">
                {resultat ? `${resultat.meta.total} annonce${resultat.meta.total > 1 ? 's' : ''}` : 'Recherche…'}{' '}
                <span className="font-sans text-lg font-semibold tracking-normal text-text-muted">{lieu}</span>
              </h2>
            </div>
          </div>

          {pastillesActives.length > 0 && (
            <div className="mb-8 flex flex-wrap items-center gap-2">
              {pastillesActives.map(({ libelle, icone, retirer }) => (
                <button
                  key={libelle}
                  type="button"
                  onClick={() => modifierFiltres(retirer)}
                  className="inline-flex min-h-9 items-center gap-2 rounded-full bg-primary-light pr-2.5 pl-3.5 text-sm font-semibold text-primary transition hover:bg-navy hover:text-white"
                >
                  {createElement(icone, { size: 15, 'aria-hidden': true })}
                  {libelle}
                  <X size={15} aria-hidden="true" />
                  <span className="sr-only">Retirer ce filtre</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setParametres(new URLSearchParams())}
                className="min-h-9 px-2 text-sm font-semibold text-text-muted underline-offset-4 transition hover:text-ink hover:underline"
              >
                Tout effacer
              </button>
            </div>
          )}

          {isLoading && (
            <ul
              className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
              aria-hidden="true"
            >
              {Array.from({ length: 9 }, (_, index) => (
                <li key={index}>
                  <div className="aspect-[4/3] animate-pulse rounded-2xl bg-surface" />
                  <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-surface" />
                  <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-surface" />
                </li>
              ))}
            </ul>
          )}

          {resultat && resultat.data.length === 0 && (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-surface/50 px-6 py-20 text-center">
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary">
                <SearchX size={30} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-2xl font-bold">Aucune annonce trouvée</h3>
              <p className="mt-2 max-w-md text-text-muted">
                Essayez une autre ville, élargissez le rayon ou retirez un filtre.
              </p>
              {pastillesActives.length > 0 && (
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
              className={`grid grid-cols-1 gap-x-6 gap-y-10 transition-opacity sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${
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
            <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={resultat.meta.current_page <= 1}
                onClick={() => modifierFiltres({ page: resultat.meta.current_page - 1 })}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border transition hover:border-primary disabled:opacity-40"
              >
                <ChevronLeft size={18} aria-hidden="true" />
                <span className="sr-only">Page précédente</span>
              </button>
              {resultat.meta.last_page > 7 ? (
                <span className="px-3 text-sm font-semibold text-ink">
                  Page {resultat.meta.current_page} sur {resultat.meta.last_page}
                </span>
              ) : (
                Array.from({ length: resultat.meta.last_page }, (_, index) => index + 1).map((numero) => (
                  <button
                    key={numero}
                    type="button"
                    onClick={() => modifierFiltres({ page: numero })}
                    aria-current={numero === resultat.meta.current_page ? 'page' : undefined}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold transition ${
                      numero === resultat.meta.current_page ? 'bg-navy text-white' : 'text-text hover:bg-surface'
                    }`}
                  >
                    {numero}
                  </button>
                ))
              )}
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
    </div>
  )
}
