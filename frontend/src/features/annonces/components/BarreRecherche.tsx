import { LayoutGrid, LoaderCircle, LocateFixed, MapPin, Search } from 'lucide-react'
import { useId } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { cx } from '../../../components/ui'
import { VILLES_SUGGEREES } from '../../../lib/miseEnPage'
import { useCategories } from '../hooks/useCategories'

export interface CriteresRecherche {
  ville: string
  id_categorie: string
}

interface BarreRechercheProps {
  villeInitiale?: string
  categorieInitiale?: number
  /** Recherche "autour de moi" en cours (position du navigateur). */
  autourDeMoi?: boolean
  localisationEnCours?: boolean
  erreurLocalisation?: string | null
  onRechercher: (criteres: CriteresRecherche) => void
  onAutourDeMoi: () => void
}

/*
 * Container queries : la barre reste horizontale des que son conteneur
 * atteint 32rem (colonne du hero comprise). Entre 32 et 48rem, version
 * compacte : pastilles plus petites, boutons reduits a leur icone. En
 * dessous (telephone), les champs s'empilent pour rester lisibles.
 */
const classeSegment =
  'group col-span-2 flex min-h-14 min-w-0 items-center gap-3 rounded-2xl px-3 transition focus-within:bg-surface hover:bg-surface @lg:col-span-1 @lg:rounded-full @lg:px-4 @lg:gap-2'
const classeLibelle = 'block text-[0.65rem] leading-none font-bold tracking-[0.1em] text-ink uppercase'
const classeSaisie =
  'mt-1 w-full truncate border-none bg-transparent p-0 text-sm font-medium text-text placeholder:text-text-muted focus:outline-none'

function PastilleIcone({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-light text-cta @lg:h-8 @lg:w-8 @3xl:h-9 @3xl:w-9">
      {children}
    </span>
  )
}

/**
 * Barre de recherche des annonces (accueil et page des annonces) : ville,
 * categorie, et recherche autour de la position de l'utilisateur.
 */
export function BarreRecherche({
  villeInitiale = '',
  categorieInitiale,
  autourDeMoi = false,
  localisationEnCours = false,
  erreurLocalisation,
  onRechercher,
  onAutourDeMoi,
}: BarreRechercheProps) {
  const { data: categories } = useCategories()
  const idListe = useId()

  const soumettre = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    const donnees = new FormData(evenement.currentTarget)
    onRechercher({
      ville: String(donnees.get('ville') ?? '').trim(),
      id_categorie: String(donnees.get('id_categorie') ?? ''),
    })
  }

  return (
    <div className="@container">
      <form
        role="search"
        aria-label="Rechercher une annonce"
        onSubmit={soumettre}
        className="grid grid-cols-2 gap-1 rounded-3xl bg-bg p-2 text-left shadow-float @lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto_auto] @lg:items-center @lg:rounded-full @3xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_auto_auto]"
      >
        <label className={classeSegment}>
          <PastilleIcone>
            <MapPin size={17} aria-hidden="true" />
          </PastilleIcone>
          <span className="min-w-0 flex-1">
            <span className={classeLibelle}>Où ?</span>
            <input
              name="ville"
              type="text"
              list={idListe}
              defaultValue={villeInitiale}
              placeholder={autourDeMoi ? 'Autour de ma position' : 'Casablanca, Rabat…'}
              autoComplete="address-level2"
              className={classeSaisie}
            />
          </span>
        </label>
        <datalist id={idListe}>
          {VILLES_SUGGEREES.map((ville) => (
            <option key={ville} value={ville} />
          ))}
        </datalist>

        <label
          className={cx(
            classeSegment,
            '@lg:relative @lg:before:absolute @lg:before:inset-y-3 @lg:before:-left-0.5 @lg:before:w-px @lg:before:bg-border',
          )}
        >
          <PastilleIcone>
            <LayoutGrid size={17} aria-hidden="true" />
          </PastilleIcone>
          <span className="min-w-0 flex-1">
            <span className={classeLibelle}>Quoi ?</span>
            <select
              name="id_categorie"
              defaultValue={categorieInitiale ?? ''}
              key={categorieInitiale ?? 'toutes'}
              className={cx(classeSaisie, '-ml-1 cursor-pointer')}
            >
              <option value="">Toutes les catégories</option>
              {categories?.map((categorie) => (
                <option key={categorie.id} value={categorie.id}>
                  {categorie.nom}
                </option>
              ))}
            </select>
          </span>
        </label>

        <button
          type="button"
          onClick={onAutourDeMoi}
          disabled={localisationEnCours}
          aria-pressed={autourDeMoi}
          title="Autour de moi"
          className={cx(
            'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold transition disabled:opacity-60 @lg:h-12 @lg:w-12 @lg:rounded-full @lg:px-0',
            autourDeMoi ? 'bg-primary-light text-primary' : 'text-ink hover:bg-surface',
          )}
        >
          {localisationEnCours ? (
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed size={18} aria-hidden="true" />
          )}
          <span className="@lg:sr-only">{localisationEnCours ? 'Localisation…' : 'Autour de moi'}</span>
        </button>

        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cta px-6 text-sm font-bold text-white shadow-soft transition hover:bg-cta-hover @lg:h-12 @lg:w-12 @lg:rounded-full @lg:px-0 @3xl:w-auto @3xl:px-6"
        >
          <Search size={17} aria-hidden="true" />
          <span className="@lg:sr-only @3xl:not-sr-only">Rechercher</span>
        </button>
      </form>
      {erreurLocalisation && (
        <p role="alert" className="mt-3 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white">
          {erreurLocalisation}
        </p>
      )}
    </div>
  )
}
