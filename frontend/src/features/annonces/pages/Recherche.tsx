import { createElement, useState } from 'react'
import {
  ArrowDownUp,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  LocateFixed,
  MapPin,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { EnTetePage } from '../../../components/EnTetePage'
import {
  EmptyState,
  ErrorState,
  Modal,
  SqueletteGrilleAnnonces,
  classesBouton,
  classesChamp,
} from '../../../components/ui'
import { useSecteurs } from '../../../hooks/useSecteurs'
import { iconeCategorie } from '../../../lib/categories'
import { CONTENEUR, VILLES_SUGGEREES } from '../../../lib/miseEnPage'
import type { RechercheAnnoncesPayload, TriAnnonces } from '../../../types/annonce'
import type { SecteurActivite } from '../../../types/secteur'
import { BarreRecherche } from '../components/BarreRecherche'
import { CarteAnnonce } from '../components/CarteAnnonce'
import { useAnnonces } from '../hooks/useAnnonces'
import { useCategories } from '../hooks/useCategories'

const PAR_PAGE = 20

const optionsTri: { valeur: TriAnnonces; libelle: string }[] = [
  { valeur: 'recentes', libelle: 'Plus récentes' },
  { valeur: 'prix_croissant', libelle: 'Prix croissant' },
  { valeur: 'prix_decroissant', libelle: 'Prix décroissant' },
]
const RAYON_PAR_DEFAUT = 20
const rayons = [5, 10, 20, 50, 100] as const

function nombreOuIndefini(valeur: string | null): number | undefined {
  return valeur !== null && valeur !== '' && !Number.isNaN(Number(valeur)) ? Number(valeur) : undefined
}

/** L'URL est la source de verite des filtres (partage, retour arriere). */
function filtresDepuisUrl(parametres: URLSearchParams): RechercheAnnoncesPayload {
  return {
    ville: parametres.get('ville') || undefined,
    id_categorie: nombreOuIndefini(parametres.get('id_categorie')),
    id_secteur: nombreOuIndefini(parametres.get('id_secteur')),
    latitude: nombreOuIndefini(parametres.get('latitude')),
    longitude: nombreOuIndefini(parametres.get('longitude')),
    rayon_km: nombreOuIndefini(parametres.get('rayon_km')),
    page: nombreOuIndefini(parametres.get('page')) ?? 1,
    tri: optionsTri.some((option) => option.valeur === parametres.get('tri'))
      ? (parametres.get('tri') as TriAnnonces)
      : undefined,
    par_page: PAR_PAGE,
  }
}

const classeTitreFiltre = 'mb-3 text-xs font-bold tracking-[0.14em] text-text-muted uppercase'

function classePastille(actif: boolean): string {
  return `min-h-11 rounded-full px-4 text-sm font-semibold transition ${
    actif
      ? 'bg-navy text-white shadow-soft'
      : 'border border-border-strong bg-bg text-text hover:border-primary hover:text-primary'
  }`
}

interface PanneauFiltresProps {
  filtres: RechercheAnnoncesPayload
  secteurs: SecteurActivite[] | undefined
  autourDeMoi: boolean
  modifierFiltres: (modifications: Record<string, string | number | undefined>) => void
}

function PanneauFiltres({ filtres, secteurs, autourDeMoi, modifierFiltres }: PanneauFiltresProps) {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className={classeTitreFiltre}>Professionnels par secteur</h2>
        <select
          aria-label="Secteur d'activité du professionnel"
          value={filtres.id_secteur ?? ''}
          onChange={(evenement) => modifierFiltres({ id_secteur: evenement.target.value || undefined })}
          className={`${classesChamp()} cursor-pointer text-sm font-semibold`}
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
  const { data: resultat, isLoading, isFetching, isError, error, refetch } = useAnnonces(filtres)
  const [localisationEnCours, setLocalisationEnCours] = useState(false)
  const [filtresMobileOuverts, setFiltresMobileOuverts] = useState(false)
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
  ].filter((pastille) => Boolean(pastille)) as {
    libelle: string
    icone: typeof MapPin
    retirer: Record<string, undefined>
  }[]

  const panneau = (
    <PanneauFiltres filtres={filtres} secteurs={secteurs} autourDeMoi={autourDeMoi} modifierFiltres={modifierFiltres} />
  )

  return (
    <div className="pb-20">
      {/* ---------- En-tete + recherche par lieu ---------- */}
      <EnTetePage
        compact
        surtitre="Annonces"
        titre={
          <>
            Trouvez l’objet qu’il vous faut, <span className="text-accent">près de chez vous</span>
          </>
        }
      >
        <div className="mt-6 max-w-4xl">
          <BarreRecherche
            key={`${filtres.ville ?? ''}-${filtres.id_categorie ?? ''}`}
            villeInitiale={filtres.ville ?? ''}
            categorieInitiale={filtres.id_categorie}
            autourDeMoi={autourDeMoi}
            localisationEnCours={localisationEnCours}
            erreurLocalisation={erreurLocalisation}
            onRechercher={({ ville, id_categorie }) =>
              // Une ville saisie remplace la recherche "autour de moi".
              modifierFiltres({ ville, id_categorie, ...(ville ? quitterAutourDeMoi : {}) })
            }
            onAutourDeMoi={autourDeMoi ? () => modifierFiltres(quitterAutourDeMoi) : activerAutourDeMoi}
          />
        </div>

        <ul
          aria-label="Catégories"
          className="-mx-4 mt-6 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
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
                    actif
                      ? 'bg-white text-navy'
                      : 'border border-white/20 bg-white/[0.08] text-white hover:border-white/40 hover:bg-white/15'
                  }`}
                >
                  {createElement(categorie ? iconeCategorie(categorie) : LayoutGrid, { size: 16, 'aria-hidden': true })}
                  {categorie?.nom ?? 'Toutes'}
                </button>
              </li>
            )
          })}
        </ul>
      </EnTetePage>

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
          <button
            type="button"
            onClick={() => setFiltresMobileOuverts(true)}
            className={`${classesBouton({ variante: 'secondary', pleineLargeur: true })} mb-6 lg:hidden`}
          >
            <SlidersHorizontal size={18} aria-hidden="true" />
            Filtres
            {pastillesActives.length > 0 && (
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-navy px-1.5 text-xs text-white">
                {pastillesActives.length}
              </span>
            )}
          </button>
          <Modal
            ouvert={filtresMobileOuverts}
            onFermer={() => setFiltresMobileOuverts(false)}
            titre="Filtres"
            actions={
              <button
                type="button"
                onClick={() => setFiltresMobileOuverts(false)}
                className={classesBouton({ variante: 'navy', pleineLargeur: true })}
              >
                {resultat
                  ? `Voir ${resultat.meta.total} annonce${resultat.meta.total > 1 ? 's' : ''}`
                  : 'Voir les annonces'}
              </button>
            }
          >
            {panneau}
          </Modal>

          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="resultats-titre" className="text-2xl font-bold sm:text-3xl" aria-live="polite">
                {resultat ? `${resultat.meta.total} annonce${resultat.meta.total > 1 ? 's' : ''}` : 'Recherche…'}{' '}
                <span className="font-sans text-lg font-semibold tracking-normal text-text-muted">{lieu}</span>
              </h2>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-text">
              <ArrowDownUp size={16} className="text-text-muted" aria-hidden="true" />
              Trier par
              <select
                value={filtres.tri ?? (autourDeMoi ? '' : 'recentes')}
                onChange={(evenement) => modifierFiltres({ tri: evenement.target.value || undefined })}
                className="min-h-11 cursor-pointer rounded-full border border-border-strong bg-bg px-4 font-semibold text-ink transition hover:border-primary focus:border-primary focus:ring-4 focus:ring-primary-light focus:outline-none"
              >
                {autourDeMoi && <option value="">Les plus proches</option>}
                {optionsTri.map((option) => (
                  <option key={option.valeur} value={option.valeur}>
                    {option.libelle}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {pastillesActives.length > 0 && (
            <div className="mb-8 flex flex-wrap items-center gap-2">
              {pastillesActives.map(({ libelle, icone, retirer }) => (
                <button
                  key={libelle}
                  type="button"
                  onClick={() => modifierFiltres(retirer)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary-light pr-3 pl-4 text-sm font-semibold text-primary transition hover:bg-navy hover:text-white"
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
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-cta underline-offset-4 transition hover:bg-accent-light hover:underline"
              >
                Tout effacer
              </button>
            </div>
          )}

          {isLoading && (
            <SqueletteGrilleAnnonces nombre={9} classeGrille="sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" />
          )}

          {isError && (
            <ErrorState
              titre="Impossible de charger les annonces"
              erreur={error}
              onReessayer={() => refetch()}
              enCours={isFetching}
            />
          )}

          {resultat && resultat.data.length === 0 && (
            <EmptyState
              icone={<SearchX size={32} aria-hidden="true" />}
              titre="Aucune annonce trouvée"
              description="Essayez une autre ville, élargissez le rayon ou retirez un filtre."
              action={
                pastillesActives.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setParametres(new URLSearchParams())}
                    className={classesBouton({ variante: 'navy' })}
                  >
                    Voir toutes les annonces
                  </button>
                )
              }
            />
          )}

          {resultat && resultat.data.length > 0 && (
            <ul
              className={`grid grid-cols-1 gap-x-6 gap-y-10 transition-opacity sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${
                isFetching ? 'opacity-60' : ''
              }`}
            >
              {resultat.data.map((annonce) => (
                <li key={annonce.id}>
                  <CarteAnnonce annonce={annonce} avecReservation />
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
