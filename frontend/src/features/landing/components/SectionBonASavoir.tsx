import { Clock, Tag, UserRound } from 'lucide-react'
import { EnTeteSection } from './EnTeteSection'

/** Regles cles tirees du cadrage (docs/base-de-donnees.md). */
const regles = [
  {
    icone: Clock,
    titre: '24 h pour répondre',
    description:
      'Le propriétaire accepte ou refuse dans les 24 h. Sans réponse, la demande expire : ce n’est pas un refus, vous pouvez en refaire une.',
  },
  {
    icone: Tag,
    titre: 'Le propriétaire fixe le prix',
    description:
      'Chaque objet se loue au prix par jour fixé par son propriétaire. Le paiement passe toujours par la plateforme.',
  },
  {
    icone: UserRound,
    titre: 'Un seul compte',
    description:
      'Particulier ou professionnel, le même compte permet de prêter et d’emprunter, selon votre besoin du moment.',
  },
] as const

export function SectionBonASavoir() {
  return (
    <section aria-labelledby="bon-a-savoir-titre" className="bg-bg px-4 pb-16 sm:px-6 sm:pb-24 lg:px-10">
      <div className="mx-auto max-w-screen-2xl rounded-[2rem] bg-surface p-8 sm:p-12">
        <EnTeteSection id="bon-a-savoir-titre" surtitre="Bon à savoir" titre="Les règles en bref" className="mb-10" />
        <ul className="grid gap-8 md:grid-cols-3 md:gap-10">
          {regles.map(({ icone: Icone, titre, description }) => (
            <li key={titre} className="flex gap-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-accent">
                <Icone size={22} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xl font-bold">{titre}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
