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
 * Container queries : la barre s'adapte a la largeur de son conteneur.
 * Etroite (colonne du hero, mobile) : champs empiles. A partir de 48rem :
 * une seule ligne, "Autour de moi" reduit a une icone.
 */
const classeSegment =
  'group col-span-2 flex min-h-14 min-w-0 items-center gap-3 rounded-2xl px-3 transition focus-within:bg-surface hover:bg-surface @3xl:col-span-1 @3xl:rounded-full @3xl:px-4'
const classeLibelle = 'block text-[0.65rem] leading-none font-bold tracking-[0.1em] text-ink uppercase'
const classeSaisie =
  'mt-1 w-full truncate border-none bg-transparent p-0 text-sm font-medium text-text placeholder:text-text-muted focus:outline-none'

function PastilleIcone({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-light text-cta">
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
        className="grid grid-cols-2 gap-1 rounded-3xl bg-bg p-2 text-left shadow-float @3xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_auto_auto] @3xl:items-center @3xl:rounded-full"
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
            '@3xl:relative @3xl:before:absolute @3xl:before:inset-y-3 @3xl:before:-left-0.5 @3xl:before:w-px @3xl:before:bg-border',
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
            'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold transition disabled:opacity-60 @3xl:h-12 @3xl:w-12 @3xl:rounded-full @3xl:px-0',
            autourDeMoi ? 'bg-primary-light text-primary' : 'text-ink hover:bg-surface',
          )}
        >
          {localisationEnCours ? (
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed size={18} aria-hidden="true" />
          )}
          <span className="@3xl:sr-only">{localisationEnCours ? 'Localisation…' : 'Autour de moi'}</span>
        </button>

        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cta px-6 text-sm font-bold text-white shadow-soft transition hover:bg-cta-hover @3xl:rounded-full"
        >
          <Search size={17} aria-hidden="true" />
          Rechercher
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
