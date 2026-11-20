import { useState } from 'react'
import { CalendarCheck, FilePlus, Inbox, KeyRound, Search, Send, ThumbsUp } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { EnTeteSection } from './EnTeteSection'

interface Etape {
  icone: LucideIcon
  titre: string
  description: string
}

const parcours: Record<'preter' | 'emprunter', { libelle: string; etapes: Etape[] }> = {
  preter: {
    libelle: 'Je prête',
    etapes: [
      {
        icone: FilePlus,
        titre: 'Je publie mon objet',
        description: 'Photos, description, prix ou prêt gratuit, disponibilités : votre annonce est prête en quelques minutes.',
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
  emprunter: {
    libelle: 'J’emprunte',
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
}

type CleParcours = keyof typeof parcours

export function SectionCommentCaMarche() {
  const [actif, setActif] = useState<CleParcours>('preter')

  return (
    <section id="comment-ca-marche" aria-labelledby="etapes-titre" className="bg-bg px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-screen-2xl">
        <EnTeteSection
          id="etapes-titre"
          centre
          surtitre="Comment ça marche"
          titre="Quatre étapes, c’est tout"
          className="mb-10"
        />

        <div role="tablist" aria-label="Choisir un parcours" className="mx-auto mb-14 flex w-fit rounded-full bg-surface p-1.5">
          {(Object.keys(parcours) as CleParcours[]).map((cle) => (
            <button
              key={cle}
              type="button"
              role="tab"
              id={`onglet-${cle}`}
              aria-selected={actif === cle}
              aria-controls="panneau-etapes"
              onClick={() => setActif(cle)}
              className={`min-h-11 rounded-full px-6 text-sm font-bold transition ${
                actif === cle ? 'bg-navy text-white shadow-soft' : 'text-text-muted hover:text-ink'
              }`}
            >
              {parcours[cle].libelle}
            </button>
          ))}
        </div>

        <ol
          id="panneau-etapes"
          role="tabpanel"
          aria-labelledby={`onglet-${actif}`}
          className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
        >
          {parcours[actif].etapes.map((etape, index) => {
            const Icone = etape.icone

            return (
              <li key={etape.titre} className="animate-fade-in relative text-center">
                {index < parcours[actif].etapes.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-9 left-[calc(50%+3rem)] hidden w-[calc(100%-6rem+1.5rem)] border-t-2 border-dashed border-border lg:block"
                  />
                )}
                <span className="relative mx-auto mb-6 flex h-18 w-18 items-center justify-center rounded-3xl bg-primary-light text-primary">
                  <Icone size={30} strokeWidth={1.7} aria-hidden="true" />
                  <span className="absolute -top-2 -right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-cta font-display text-sm font-bold text-white ring-4 ring-bg">
                    {index + 1}
                  </span>
                </span>
                <h3 className="mb-2 text-xl leading-snug font-bold">{etape.titre}</h3>
                <p className="mx-auto max-w-xs text-sm leading-relaxed text-text-muted">{etape.description}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
