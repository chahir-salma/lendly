import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { iconeCategorie } from '../../../lib/categories'
import { useCategories } from '../../annonces/hooks/useCategories'
import { EnTeteSection } from './EnTeteSection'

export function SectionCategories() {
  const { data: categories, isLoading } = useCategories()

  return (
    <section aria-labelledby="categories-titre" className="bg-bg px-4 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <EnTeteSection
            id="categories-titre"
            surtitre="Catégories"
            titre="Tout ce qu’il vous faut, à deux pas"
            description="Du matériel de bricolage à la tente de camping, trouvez l’objet idéal sans l’acheter."
          />
          <Link
            to="/annonces"
            className="group inline-flex shrink-0 items-center gap-2 font-bold text-primary no-underline"
          >
            Toutes les annonces
            <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {isLoading &&
            Array.from({ length: 6 }, (_, index) => (
              <li key={index} className="h-40 animate-pulse rounded-3xl bg-surface" aria-hidden="true" />
            ))}
          {categories?.map((categorie) => {
            const Icone = iconeCategorie(categorie)

            return (
              <li key={categorie.id}>
                <Link
                  to={`/annonces?id_categorie=${categorie.id}`}
                  className="group flex h-full flex-col justify-between gap-8 rounded-3xl border border-border bg-bg p-5 no-underline transition duration-300 hover:-translate-y-1 hover:border-transparent hover:bg-navy hover:shadow-soft-lg"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary transition duration-300 group-hover:bg-white/10 group-hover:text-accent">
                    <Icone size={24} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-display text-lg font-bold text-ink transition group-hover:text-white">
                      {categorie.nom}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1 text-sm text-text-muted transition group-hover:text-white/70">
                      Explorer
                      <ArrowRight size={14} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
