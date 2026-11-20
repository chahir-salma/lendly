import { ArrowRight, BadgeCheck, HeartHandshake, Leaf, LifeBuoy, Lock, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EnTetePage } from '../../../components/EnTetePage'
import { Logo } from '../../../components/Logo'
import { CONTENEUR } from '../../../lib/miseEnPage'
import { EnTeteSection } from '../components/EnTeteSection'
import { SectionAppelAction } from '../components/SectionAppelAction'

// TODO: textes provisoires, a ajuster

const valeurs = [
  {
    icone: MapPin,
    titre: 'Proximité',
    texte: 'Les objets dont vous avez besoin sont souvent à quelques rues. Lendly vous les rend accessibles.',
  },
  {
    icone: HeartHandshake,
    titre: 'Confiance',
    texte: 'Des membres à l’identité vérifiée et des avis après chaque échange : on sait à qui l’on prête.',
  },
  {
    icone: Leaf,
    titre: 'Partage',
    texte:
      'Moins d’achats inutiles, plus d’objets qui servent. Un geste simple, bon pour le portefeuille et la planète.',
  },
] as const

const engagements = [
  {
    icone: BadgeCheck,
    titre: 'Identité vérifiée',
    texte: 'CIN et selfie contrôlés par notre équipe pour chaque membre.',
  },
  { icone: Lock, titre: 'Paiement sécurisé', texte: 'Les locations passent par un prestataire de paiement reconnu.' },
  {
    icone: LifeBuoy,
    titre: 'Accompagnement',
    texte: 'En cas de litige, notre équipe vous accompagne jusqu’à la résolution.',
  },
] as const

export function NotreHistoire() {
  return (
    <>
      <EnTetePage
        surtitre="Notre histoire"
        titre={
          <>
            Le partage, <span className="text-accent">en confiance</span>
          </>
        }
        description="Pourquoi nous avons créé Lendly, et ce que nous voulons construire avec vous."
        aside={
          <div aria-hidden="true" className="relative mx-auto hidden aspect-square w-full max-w-xs lg:block">
            <div className="absolute inset-0 rounded-full bg-white/[0.04] ring-1 ring-white/10" />
            <div className="absolute inset-10 rounded-full bg-white/[0.05] ring-1 ring-white/10" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Logo size={120} showText={false} className="text-white" />
            </div>
          </div>
        }
      />

      {/* ---------- Le constat ---------- */}
      <section aria-labelledby="constat-titre" className={`${CONTENEUR} py-20 sm:py-28`}>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <EnTeteSection
              id="constat-titre"
              surtitre="Le constat"
              titre="Des objets qui dorment, des voisins qui cherchent"
            />
          </div>

          <div className="space-y-6 text-lg leading-relaxed text-text">
            <p>
              Une perceuse sert en moyenne quelques minutes dans toute sa vie. Une tente, un week-end par an. Une sono,
              le temps d’une fête. Le reste du temps, ces objets attendent au fond d’un placard.
            </p>

            <blockquote className="my-10 border-l-4 border-accent py-2 pl-6 sm:pl-8">
              <p className="font-display text-3xl leading-snug font-bold text-ink sm:text-4xl">
                « Pendant ce temps, quelqu’un près de chez vous en cherche un. »
              </p>
            </blockquote>

            <p>
              Lendly est né de ce constat. Nous sommes une jeune équipe basée au Maroc qui veut rendre le partage
              d’objets aussi simple et sûr qu’un achat en ligne, entre particuliers comme entre professionnels.
            </p>
            <p className="text-text-muted">
              Moins d’achats inutiles, un petit revenu pour ceux qui prêtent, des économies pour ceux qui empruntent :
              c’est ce que nous voulons construire avec vous.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- La mission ---------- */}
      <section aria-labelledby="mission-titre" className="relative isolate overflow-hidden bg-navy">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: [
              'radial-gradient(40% 70% at 50% 0%, color-mix(in srgb, var(--color-accent) 25%, transparent), transparent 70%)',
              'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)',
            ].join(','),
            backgroundSize: 'auto, 22px 22px',
          }}
        />
        <div className={`${CONTENEUR} py-20 text-center sm:py-28`}>
          <p
            id="mission-titre"
            className="mb-6 inline-flex items-center gap-2 text-sm font-bold tracking-[0.14em] text-white/80 uppercase"
          >
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            Notre mission
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
          </p>
          <p className="mx-auto max-w-4xl font-display text-3xl leading-tight font-bold text-white sm:text-5xl">
            Que chaque objet serve davantage, <span className="text-accent">grâce à ceux qui vivent autour</span>.
          </p>
        </div>
      </section>

      {/* ---------- Les valeurs ---------- */}
      <section aria-labelledby="valeurs-titre" className={`${CONTENEUR} py-20 sm:py-28`}>
        <EnTeteSection
          id="valeurs-titre"
          centre
          surtitre="Nos valeurs"
          titre="Ce en quoi nous croyons"
          className="mb-14"
        />
        <ul className="grid gap-6 md:grid-cols-3">
          {valeurs.map(({ icone: Icone, titre, texte }, index) => (
            <li
              key={titre}
              className="group relative overflow-hidden rounded-[2rem] border border-border bg-bg p-8 transition duration-300 hover:-translate-y-1 hover:shadow-soft-lg sm:p-10"
            >
              <span
                aria-hidden="true"
                className="absolute -top-4 right-6 font-display text-8xl font-bold text-surface transition group-hover:text-primary-light"
              >
                0{index + 1}
              </span>
              <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-accent">
                <Icone size={26} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h3 className="relative mt-6 text-2xl font-bold">{titre}</h3>
              <p className="relative mt-2 leading-relaxed text-text-muted">{texte}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Les engagements ---------- */}
      <section aria-labelledby="engagements-titre" className="bg-surface">
        <div className={`${CONTENEUR} grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
          <div>
            <EnTeteSection
              id="engagements-titre"
              surtitre="Nos engagements"
              titre="Un cadre sûr pour chaque échange"
              description="La confiance ne se décrète pas : elle se construit avec des règles claires."
            />
            <Link
              to="/comment-ca-marche"
              className="group mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-6 font-bold text-white no-underline transition hover:bg-primary-hover"
            >
              Voir comment ça marche
              <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid gap-4">
            {engagements.map(({ icone: Icone, titre, texte }) => (
              <li key={titre} className="flex items-center gap-5 rounded-3xl bg-bg p-6 shadow-soft">
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary">
                  <Icone size={26} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl font-bold">{titre}</h3>
                  <p className="mt-1 text-sm text-text-muted">{texte}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SectionAppelAction fond="blanc" />
    </>
  )
}
