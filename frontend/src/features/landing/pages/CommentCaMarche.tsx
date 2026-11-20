import { ArrowDown, Hand, HelpCircle, Search } from 'lucide-react'
import { EnTetePage } from '../../../components/EnTetePage'
import { SectionAppelAction } from '../components/SectionAppelAction'
import { SectionAvantages } from '../components/SectionAvantages'
import { SectionBonASavoir } from '../components/SectionBonASavoir'
import { SectionCommentCaMarche } from '../components/SectionCommentCaMarche'
import { SectionFaq } from '../components/SectionFaq'

const raccourcis = [
  { ancre: '#preter', icone: Hand, titre: 'Je veux prêter', texte: 'Publier un objet et gérer les demandes' },
  { ancre: '#emprunter', icone: Search, titre: 'Je veux emprunter', texte: 'Trouver un objet et le réserver' },
  { ancre: '#faq', icone: HelpCircle, titre: 'J’ai une question', texte: 'Les réponses aux questions fréquentes' },
] as const

export function CommentCaMarche() {
  return (
    <>
      <EnTetePage
        surtitre="Comment ça marche"
        titre={
          <>
            Prêter ou emprunter, <span className="text-accent">en quatre étapes</span>
          </>
        }
        description="Un seul compte pour prêter et emprunter. Choisissez votre parcours et laissez-vous guider."
        aside={
          <ul className="grid gap-3">
            {raccourcis.map(({ ancre, icone: Icone, titre, texte }) => (
              <li key={ancre}>
                <a
                  href={ancre}
                  className="group flex items-center gap-4 rounded-2xl bg-white/[0.07] p-4 text-white no-underline ring-1 ring-white/10 backdrop-blur transition hover:bg-white/[0.12]"
                >
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent">
                    <Icone size={22} aria-hidden="true" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-bold">{titre}</span>
                    <span className="text-sm text-white/65">{texte}</span>
                  </span>
                  <ArrowDown
                    size={18}
                    className="text-white/60 transition group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        }
      />
      <SectionCommentCaMarche />
      <SectionBonASavoir />
      <SectionAvantages />
      <SectionFaq />
      <SectionAppelAction />
    </>
  )
}
