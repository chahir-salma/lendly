import { ArrowRight, CalendarCheck, FilePlus, Hand, Inbox, KeyRound, Search, Send, ThumbsUp } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

interface Etape {
  icone: LucideIcon
  titre: string
  description: string
}

interface Parcours {
  id: string
  icone: LucideIcon
  surtitre: string
  titre: string
  etapes: Etape[]
  action: string
  lien: string
  sombre: boolean
}

const parcours: Parcours[] = [
  {
    id: 'preter',
    icone: Hand,
    surtitre: 'Je prête',
    titre: 'Rentabilisez les objets qui dorment',
    action: 'Publier un objet',
    lien: '/annonces/creer',
    sombre: true,
    etapes: [
      {
        icone: FilePlus,
        titre: 'Je publie mon objet',
        description:
          'Photos, description, prix ou prêt gratuit, disponibilités : votre annonce est prête en quelques minutes.',
      },
      {
        icone: Inbox,
        titre: 'Je reçois une demande',
        description: 'Un membre vérifié souhaite réserver votre objet pour des dates précises. Vous êtes notifié.',
      },
      {
        icone: ThumbsUp,
        titre: 'J’accepte',
        description: 'Vous avez 24 h pour accepter ou refuser. Échangez via la messagerie si besoin.',
      },
      {
        icone: KeyRound,
        titre: 'L’emprunteur paie et récupère l’objet',
        description: 'Le paiement passe par la plateforme (rien à payer pour un prêt), puis l’objet est remis.',
      },
    ],
  },
  {
    id: 'emprunter',
    icone: Search,
    surtitre: 'J’emprunte',
    titre: 'Empruntez au lieu d’acheter',
    action: 'Trouver un objet',
    lien: '/annonces',
    sombre: false,
    etapes: [
      {
        icone: Search,
        titre: 'Je trouve un objet',
        description: 'Cherchez par ville et par catégorie, puis choisissez vos dates selon les disponibilités.',
      },
      {
        icone: Send,
        titre: 'J’envoie une demande',
        description: 'Le propriétaire est notifié et peut vous écrire via la messagerie intégrée.',
      },
      {
        icone: CalendarCheck,
        titre: 'Le propriétaire accepte',
        description: 'Il a 24 h pour répondre. Sans réponse, la demande expire et vous pouvez en refaire une.',
      },
      {
        icone: KeyRound,
        titre: 'Je paie et récupère l’objet',
        description: 'Paiement sécurisé sur la plateforme (rien à payer pour un prêt), puis remise de l’objet.',
      },
    ],
  },
]

function CarteParcours({ parcours: p }: { parcours: Parcours }) {
  const IconeParcours = p.icone
  const sombre = p.sombre

  return (
    <article
      id={p.id}
      aria-labelledby={`${p.id}-titre`}
      className={`relative isolate flex flex-col overflow-hidden rounded-[2rem] p-8 sm:p-10 ${
        sombre ? 'bg-navy' : 'border border-border bg-bg shadow-soft'
      }`}
    >
      {sombre && (
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 -z-10 h-72 w-72 rounded-full bg-accent/25 blur-3xl"
        />
      )}

      <div className="flex items-center gap-4">
        <span
          className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
            sombre ? 'bg-white/10 text-accent' : 'bg-primary-light text-primary'
          }`}
        >
          <IconeParcours size={28} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div>
          <p
            className={`text-xs font-bold tracking-[0.14em] uppercase ${sombre ? 'text-white/70' : 'text-text-muted'}`}
          >
            {p.surtitre}
          </p>
          <h3
            id={`${p.id}-titre`}
            className={`text-2xl leading-tight font-bold sm:text-3xl ${sombre ? 'text-white' : ''}`}
          >
            {p.titre}
          </h3>
        </div>
      </div>

      <ol className="mt-10 flex-1">
        {p.etapes.map((etape, index) => {
          const Icone = etape.icone
          const derniere = index === p.etapes.length - 1

          return (
            <li key={etape.titre} className="relative flex gap-5 pb-8 last:pb-0">
              {!derniere && (
                <span
                  aria-hidden="true"
                  className={`absolute top-12 bottom-0 left-6 w-px -translate-x-1/2 ${sombre ? 'bg-white/15' : 'bg-border'}`}
                />
              )}
              <span
                className={`relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  sombre ? 'bg-white/10 text-white' : 'bg-surface text-primary'
                }`}
              >
                <Icone size={22} strokeWidth={1.8} aria-hidden="true" />
                <span
                  className={`absolute -top-1.5 -right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-cta font-display text-xs font-bold text-white ring-4 ${
                    sombre ? 'ring-navy' : 'ring-bg'
                  }`}
                >
                  {index + 1}
                </span>
              </span>
              <div className="pt-1">
                <h4 className={`font-display text-lg leading-snug font-bold ${sombre ? 'text-white' : 'text-ink'}`}>
                  {etape.titre}
                </h4>
                <p className={`mt-1 text-sm leading-relaxed ${sombre ? 'text-white/70' : 'text-text-muted'}`}>
                  {etape.description}
                </p>
              </div>
            </li>
          )
        })}
      </ol>

      <Link
        to={p.lien}
        className={`group mt-10 inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full px-7 font-bold no-underline transition ${
          sombre ? 'bg-cta text-white hover:bg-cta-hover' : 'bg-navy text-white hover:bg-primary-hover'
        }`}
      >
        {p.action}
        <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </article>
  )
}

/** Les deux parcours cote a cote, en frise verticale. */
export function SectionCommentCaMarche() {
  return (
    <section
      id="comment-ca-marche"
      aria-label="Les deux parcours"
      className="bg-bg px-4 py-16 sm:px-6 sm:py-24 lg:px-10"
    >
      <div className="mx-auto grid max-w-screen-2xl gap-6 lg:grid-cols-2">
        {parcours.map((p) => (
          <CarteParcours key={p.id} parcours={p} />
        ))}
      </div>
    </section>
  )
}
