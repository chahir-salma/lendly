import { ArrowRight, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorState, Skeleton, SqueletteRangeeAnnonces } from '../../../components/ui'
import { iconeCategorie } from '../../../lib/categories'
import { CONTENEUR } from '../../../lib/miseEnPage'
import { useCategories } from '../../annonces/hooks/useCategories'
import { HeroAccueil } from '../components/HeroAccueil'
import { RangeeCategorie } from '../components/RangeeCategorie'

/**
 * Accueil volontairement simple : le hero (recherche par lieu + les deux
 * parcours "Je prete" / "J'emprunte"), puis les annonces par categorie.
 * Le detail (fonctionnement, histoire, contact) est sur des pages dediees.
 */
export function Accueil() {
  const { data: categories, isLoading, isError, error, refetch, isFetching } = useCategories()

  return (
    <>
      <HeroAccueil />

      {/* Barre de categories */}
      <nav aria-label="Catégories" className="sticky top-18 z-20 border-b border-border bg-bg/95 backdrop-blur-md">
        <ul
          className={`${CONTENEUR} flex [scrollbar-width:none] gap-2 overflow-x-auto py-3 [&::-webkit-scrollbar]:hidden`}
        >
          {isLoading &&
            [0, 1, 2, 3, 4, 5].map((index) => (
              <li key={index} className="shrink-0">
                <Skeleton className="h-11 w-28 rounded-full" />
              </li>
            ))}
          {categories?.map((categorie) => {
            const Icone = iconeCategorie(categorie)

            return (
              <li key={categorie.id} className="shrink-0">
                <Link
                  to={`/annonces?id_categorie=${categorie.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold text-text no-underline transition hover:border-primary hover:bg-primary-light hover:text-primary"
                >
                  <Icone size={18} strokeWidth={1.8} aria-hidden="true" />
                  {categorie.nom}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className={`${CONTENEUR} py-6 sm:py-10`}>
        {isLoading && (
          <div className="flex flex-col gap-12" role="status" aria-label="Chargement des annonces">
            {[0, 1].map((index) => (
              <div key={index}>
                <Skeleton className="mb-5 h-8 w-56" />
                <SqueletteRangeeAnnonces />
              </div>
            ))}
          </div>
        )}
        {isError && (
          <ErrorState
            titre="Impossible de charger les annonces"
            erreur={error}
            onReessayer={() => refetch()}
            enCours={isFetching}
          />
        )}
        {categories?.map((categorie) => (
          <RangeeCategorie key={categorie.id} categorie={categorie} />
        ))}
      </div>

      <section className={`${CONTENEUR} pb-20`}>
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-surface p-8 sm:flex-row sm:items-center sm:p-10">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-accent">
              <BookOpen size={22} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl font-bold">Nouveau sur Lendly ?</h2>
              <p className="mt-1 text-text-muted">
                Découvrez en 4 étapes comment prêter ou emprunter en toute confiance.
              </p>
            </div>
          </div>
          <Link
            to="/comment-ca-marche"
            className="group inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-navy px-6 font-bold text-white no-underline transition hover:bg-primary-hover"
          >
            Comment ça marche
            <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  )
}
