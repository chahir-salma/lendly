import { HeartHandshake, Leaf, MapPin } from 'lucide-react'
import { Logo } from '../../../components/Logo'
import { EnTeteSection } from './EnTeteSection'

const valeurs = [
  { icone: MapPin, titre: 'Proximité', texte: 'Des objets à quelques rues de chez vous.' },
  { icone: HeartHandshake, titre: 'Confiance', texte: 'Des membres vérifiés, des avis après chaque échange.' },
  { icone: Leaf, titre: 'Partage', texte: 'Moins d’achats inutiles, plus d’objets qui servent.' },
] as const

// TODO: texte provisoire, a ajuster
export function SectionAPropos() {
  return (
    <section id="a-propos" aria-labelledby="a-propos-titre" className="bg-bg px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
      <div className="mx-auto grid max-w-screen-2xl items-center gap-14 lg:grid-cols-2 lg:gap-20">
        {/* Visuel */}
        <div className="relative isolate order-last overflow-hidden rounded-[2rem] bg-navy p-10 sm:p-12 lg:order-first">
          <div aria-hidden="true" className="absolute -top-20 -right-20 -z-10 h-72 w-72 rounded-full bg-accent/25 blur-3xl" />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }}
          />
          <Logo size={72} showText={false} className="text-white" />
          <p className="mt-8 font-display text-4xl leading-tight font-bold text-white">
            Le partage,
            <br />
            <span className="text-accent">en confiance.</span>
          </p>
          <ul className="mt-10 space-y-5">
            {valeurs.map(({ icone: Icone, titre, texte }) => (
              <li key={titre} className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent">
                  <Icone size={20} aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-bold text-white">{titre}</span>
                  <span className="text-sm text-white/70">{texte}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Texte */}
        <div>
          <EnTeteSection id="a-propos-titre" surtitre="À propos" titre="Pourquoi nous avons créé Lendly" />
          <div className="mt-8 space-y-5 text-lg leading-relaxed text-text">
            <p>
              Une perceuse sert en moyenne quelques minutes dans toute sa vie. Une tente, un week-end par an. Pendant ce
              temps, quelqu’un près de chez vous en cherche une.
            </p>
            <p>
              Nous sommes une jeune équipe basée au Maroc qui veut rendre le partage d’objets simple et sûr, entre
              particuliers comme entre professionnels.
            </p>
            <p className="text-text-muted">
              Moins d’achats inutiles, un petit revenu pour ceux qui prêtent, des économies pour ceux qui empruntent :
              c’est ce que nous voulons construire avec vous.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
