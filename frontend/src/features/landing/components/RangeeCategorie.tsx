import { createElement, useRef } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SqueletteCarteAnnonce } from '../../../components/ui'
import { iconeCategorie } from '../../../lib/categories'
import type { Categorie } from '../../../types/categorie'
import { CarteAnnonce } from '../../annonces/components/CarteAnnonce'
import { useAnnonces } from '../../annonces/hooks/useAnnonces'

interface RangeeCategorieProps {
  categorie: Categorie
}

const classeFleche =
  'inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-bg text-ink transition hover:border-primary hover:shadow-soft disabled:opacity-40'

/** Rangee d'annonces d'une categorie, defilable horizontalement. */
export function RangeeCategorie({ categorie }: RangeeCategorieProps) {
  const { data: resultat, isLoading } = useAnnonces({ id_categorie: categorie.id, par_page: 10 })
  const listeRef = useRef<HTMLUListElement>(null)

  const defiler = (sens: 1 | -1) => {
    const liste = listeRef.current
    if (liste) {
      liste.scrollBy({ left: sens * liste.clientWidth * 0.85, behavior: 'smooth' })
    }
  }

  // Une categorie sans annonce publiee n'occupe pas de place sur l'accueil.
  if (!isLoading && (!resultat || resultat.data.length === 0)) {
    return null
  }

  const titreId = `rangee-${categorie.slug}`

  return (
    <section aria-labelledby={titreId} className="py-8 sm:py-10">
      <div className="mb-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary sm:inline-flex">
              {createElement(iconeCategorie(categorie), { size: 24, strokeWidth: 1.8, 'aria-hidden': true })}
            </span>
            <h2 id={titreId} className="text-2xl font-bold sm:text-3xl">
              {categorie.nom}
              {resultat && (
                <span className="ml-3 align-middle font-sans text-sm font-semibold tracking-normal whitespace-nowrap text-text-muted">
                  {resultat.meta.total} annonce{resultat.meta.total > 1 ? 's' : ''}
                </span>
              )}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to={`/annonces?id_categorie=${categorie.id}`}
              className="group inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-bold whitespace-nowrap text-primary no-underline transition hover:bg-primary-light"
            >
              Voir tout
              <ArrowRight size={16} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            {/* Sur mobile, la rangee se fait defiler au doigt : pas de fleches. */}
            <div className="hidden items-center gap-2 md:flex">
              <button type="button" className={classeFleche} onClick={() => defiler(-1)}>
                <ChevronLeft size={18} aria-hidden="true" />
                <span className="sr-only">Annonces précédentes</span>
              </button>
              <button type="button" className={classeFleche} onClick={() => defiler(1)}>
                <ChevronRight size={18} aria-hidden="true" />
                <span className="sr-only">Annonces suivantes</span>
              </button>
            </div>
          </div>
        </div>
        {categorie.description && (
          <p className="mt-1 max-w-2xl text-sm text-text-muted sm:pl-16 sm:text-base">{categorie.description}</p>
        )}
      </div>

      <ul
        ref={listeRef}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-5 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:-mx-10 lg:scroll-px-10 lg:px-10 [&::-webkit-scrollbar]:hidden"
      >
        {isLoading &&
          Array.from({ length: 5 }, (_, index) => (
            <li
              key={index}
              aria-hidden="true"
              className="w-[72%] shrink-0 sm:w-[44%] md:w-[31%] lg:w-[23%] xl:w-[18.5%]"
            >
              <SqueletteCarteAnnonce />
            </li>
          ))}
        {resultat?.data.map((annonce) => (
          <li key={annonce.id} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[31%] lg:w-[23%] xl:w-[18.5%]">
            <CarteAnnonce annonce={annonce} />
          </li>
        ))}
      </ul>
    </section>
  )
}
