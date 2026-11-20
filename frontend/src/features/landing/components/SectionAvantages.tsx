import { BadgeCheck, Check, LifeBuoy, Lock, MessageCircle, ShieldCheck, Star } from 'lucide-react'
import { EnTeteSection } from './EnTeteSection'

const avantages = [
  {
    icone: Lock,
    titre: 'Paiement sécurisé',
    description:
      'Les locations passent par un prestataire reconnu. Aucune donnée bancaire ne transite par nos serveurs.',
  },
  {
    icone: MessageCircle,
    titre: 'Messagerie intégrée',
    description:
      'Échangez avec le propriétaire ou l’emprunteur avant et pendant la location, directement sur la plateforme.',
  },
  {
    icone: Star,
    titre: 'Avis après chaque location',
    description: 'Propriétaire et emprunteur se notent mutuellement : la confiance se construit à chaque échange.',
  },
  {
    icone: LifeBuoy,
    titre: 'Accompagnement en cas de litige',
    description: 'Un souci avec une réservation ? Notre équipe prend le relais jusqu’à la résolution.',
  },
] as const

const etapesVerification = ['CIN recto-verso', 'Selfie de contrôle', 'Validation par notre équipe'] as const

export function SectionAvantages() {
  return (
    <section
      id="fonctionnalites"
      aria-labelledby="avantages-titre"
      className="bg-surface px-4 py-20 sm:px-6 sm:py-28 lg:px-10"
    >
      <div className="mx-auto max-w-screen-2xl">
        <EnTeteSection
          id="avantages-titre"
          surtitre="Pourquoi Lendly"
          titre="Échanger en toute confiance"
          description="Tout est pensé pour que prêter ou emprunter soit aussi simple que sûr."
          className="mb-14"
        />

        <div className="grid gap-5 lg:grid-cols-3 lg:grid-rows-2">
          {/* Carte principale : verification d'identite */}
          <article className="relative isolate flex flex-col overflow-hidden rounded-[2rem] bg-navy p-8 sm:p-10 lg:row-span-2">
            <div
              aria-hidden="true"
              className="absolute -bottom-28 -left-20 -z-10 h-80 w-80 rounded-full bg-accent/20 blur-3xl"
            />
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-accent">
              <ShieldCheck size={30} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <h3 className="mt-6 text-3xl leading-tight font-bold text-white">Une communauté vérifiée</h3>
            <p className="mt-3 leading-relaxed text-white/75">
              Chaque membre fait vérifier son identité par notre équipe. Vous savez toujours à qui vous prêtez.
            </p>

            <div className="mt-8 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10 lg:mt-auto">
              <div className="mb-4 flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white font-bold text-navy">
                  SA
                </span>
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-white">
                    Sara A. <BadgeCheck size={16} className="text-accent" aria-hidden="true" />
                  </p>
                  <p className="text-xs text-white/60">Identité vérifiée</p>
                </div>
              </div>
              <ul className="space-y-2.5">
                {etapesVerification.map((etape) => (
                  <li key={etape} className="flex items-center gap-2.5 text-sm text-white/85">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-mint text-mint-ink">
                      <Check size={12} strokeWidth={3.5} aria-hidden="true" />
                    </span>
                    {etape}
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {avantages.map(({ icone: Icone, titre, description }) => (
            <article
              key={titre}
              className="group rounded-[2rem] border border-border bg-bg p-7 transition duration-300 hover:-translate-y-1 hover:shadow-soft-lg"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary transition group-hover:bg-navy group-hover:text-accent">
                <Icone size={24} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-bold">{titre}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
