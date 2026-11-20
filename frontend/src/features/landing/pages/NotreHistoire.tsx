import { EnTetePage } from '../../../components/EnTetePage'
import { SectionAPropos } from '../components/SectionAPropos'
import { SectionAppelAction } from '../components/SectionAppelAction'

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
      />
      <SectionAPropos />
      <SectionAppelAction />
    </>
  )
}
