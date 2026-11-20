import { ArrowRight, Check, Hand, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EnTeteSection } from './EnTeteSection'

const pointsPreteur = [
  'Location payante ou prêt gratuit : vous choisissez',
  'Vous acceptez ou refusez chaque demande',
  'Des emprunteurs à l’identité vérifiée',
] as const

const pointsEmprunteur = [
  'Des objets disponibles près de chez vous',
  'Une réponse du propriétaire sous 24 h',
  'Un paiement sécurisé sur la plateforme',
] as const

export function SectionParcours() {
  return (
    <section aria-labelledby="parcours-titre" className="bg-surface px-4 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <EnTeteSection
          id="parcours-titre"
          centre
          surtitre="Un compte, deux usages"
          titre="Prêtez un jour, empruntez le lendemain"
          description="Particulier ou professionnel, vous n’avez rien à choisir à l’inscription : prêtez ou empruntez selon votre besoin du moment."
          className="mb-14"
        />

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Je prete */}
          <article className="relative isolate overflow-hidden rounded-[2rem] bg-navy p-8 sm:p-10">
            <div
              aria-hidden="true"
              className="absolute -top-24 -right-24 -z-10 h-72 w-72 rounded-full bg-accent/25 blur-3xl"
            />
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-accent">
              <Hand size={28} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <p className="mt-6 text-sm font-bold tracking-[0.14em] text-white/70 uppercase">Je prête</p>
            <h3 className="mt-2 text-3xl leading-tight font-bold text-white">Rentabilisez les objets qui dorment</h3>
            <ul className="mt-6 space-y-3">
              {pointsPreteur.map((point) => (
                <li key={point} className="flex items-start gap-3 text-white/85">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-navy">
                    <Check size={13} strokeWidth={3.5} aria-hidden="true" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <Link
              to="/annonces/creer"
              className="group mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-cta px-7 font-bold text-white no-underline transition hover:bg-cta-hover"
            >
              Je prête
              <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </article>

          {/* J'emprunte */}
          <article className="relative isolate overflow-hidden rounded-[2rem] border border-border bg-bg p-8 shadow-soft sm:p-10">
            <div
              aria-hidden="true"
              className="absolute -right-24 -bottom-24 -z-10 h-72 w-72 rounded-full bg-primary-light blur-2xl"
            />
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
              <Search size={28} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <p className="mt-6 text-sm font-bold tracking-[0.14em] text-text-muted uppercase">J’emprunte</p>
            <h3 className="mt-2 text-3xl leading-tight font-bold">Empruntez au lieu d’acheter</h3>
            <ul className="mt-6 space-y-3">
              {pointsEmprunteur.map((point) => (
                <li key={point} className="flex items-start gap-3 text-text">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy text-white">
                    <Check size={13} strokeWidth={3.5} aria-hidden="true" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <Link
              to="/annonces"
              className="group mt-9 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-primary px-7 font-bold text-primary no-underline transition hover:bg-navy hover:text-white"
            >
              J’emprunte
              <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </div>
    </section>
  )
}
