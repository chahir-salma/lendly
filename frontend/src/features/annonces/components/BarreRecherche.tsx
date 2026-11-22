import { LayoutGrid, LoaderCircle, LocateFixed, MapPin, Search } from 'lucide-react'
import { useId } from 'react'
import type { FormEvent } from 'react'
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

const classeSegment =
  'group col-span-2 flex min-h-16 items-center gap-3 rounded-2xl px-4 transition focus-within:bg-surface hover:bg-surface @2xl:col-span-1 @2xl:rounded-full @2xl:px-5'
const classeLibelle = 'text-[0.7rem] font-bold tracking-[0.08em] text-text-muted uppercase'
const classeSaisie =
  'w-full truncate border-none bg-transparent p-0 text-base font-semibold text-ink placeholder:font-medium placeholder:text-text-muted focus:outline-none'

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
    // Container query : la barre s'adapte a la largeur de son conteneur
    // (colonne etroite du hero ou pleine largeur), pas a celle de l'ecran.
    <div className="@container">
      <form
        role="search"
        aria-label="Rechercher une annonce"
        onSubmit={soumettre}
        className="grid grid-cols-2 gap-1 rounded-3xl bg-bg p-2 text-left shadow-float @2xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto_auto] @2xl:items-center @2xl:gap-0 @2xl:rounded-full"
      >
        <label className={classeSegment}>
          <MapPin size={20} className="shrink-0 text-cta" aria-hidden="true" />
          <span className="flex min-w-0 flex-1 flex-col">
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
            '@2xl:relative @2xl:before:absolute @2xl:before:inset-y-3 @2xl:before:left-0 @2xl:before:w-px @2xl:before:bg-border',
          )}
        >
          <LayoutGrid size={20} className="shrink-0 text-cta" aria-hidden="true" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className={classeLibelle}>Quoi ?</span>
            <select
              name="id_categorie"
              defaultValue={categorieInitiale ?? ''}
              key={categorieInitiale ?? 'toutes'}
              className={cx(classeSaisie, 'cursor-pointer')}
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
          className={cx(
            'inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold transition disabled:opacity-60 @2xl:mx-1 @2xl:min-h-12 @2xl:rounded-full',
            autourDeMoi ? 'bg-primary-light text-primary' : 'text-ink hover:bg-surface',
          )}
        >
          {localisationEnCours ? (
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed size={18} aria-hidden="true" />
          )}
          {localisationEnCours ? 'Localisation…' : 'Autour de moi'}
        </button>

        <button
          type="submit"
          className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-cta px-6 font-bold text-white shadow-soft transition hover:bg-cta-hover @2xl:rounded-full @2xl:px-7"
        >
          <Search size={19} aria-hidden="true" />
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
