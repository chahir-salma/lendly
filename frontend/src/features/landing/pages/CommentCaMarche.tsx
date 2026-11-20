import { EnTetePage } from '../../../components/EnTetePage'
import { SectionAppelAction } from '../components/SectionAppelAction'
import { SectionAvantages } from '../components/SectionAvantages'
import { SectionCommentCaMarche } from '../components/SectionCommentCaMarche'
import { SectionFaq } from '../components/SectionFaq'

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
      />
      <SectionCommentCaMarche />
      <SectionAvantages />
      <SectionFaq />
      <SectionAppelAction />
    </>
  )
}
