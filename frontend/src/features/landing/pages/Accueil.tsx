import { HeroAccueil } from '../components/HeroAccueil'
import { SectionAPropos } from '../components/SectionAPropos'
import { SectionAppelAction } from '../components/SectionAppelAction'
import { SectionAvantages } from '../components/SectionAvantages'
import { SectionCategories } from '../components/SectionCategories'
import { SectionCommentCaMarche } from '../components/SectionCommentCaMarche'
import { SectionFaq } from '../components/SectionFaq'
import { SectionParcours } from '../components/SectionParcours'

/**
 * Accueil : alternance navy / blanc / teinte.
 * Hero (navy) > Categories (blanc) > Parcours (teinte) > Comment ca marche
 * (blanc) > Avantages (teinte) > A propos (blanc) > Appel a l'action
 * (teinte, carte navy) > FAQ (blanc) > pied de page (navy).
 */
export function Accueil() {
  return (
    <>
      <HeroAccueil />
      <SectionCategories />
      <SectionParcours />
      <SectionCommentCaMarche />
      <SectionAvantages />
      <SectionAPropos />
      <SectionAppelAction />
      <SectionFaq />
    </>
  )
}
