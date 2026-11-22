import { ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Accordion, classesBouton } from '../../../components/ui'
import { themesFaq } from '../../aide/faq'
import { EnTeteSection } from './EnTeteSection'

/** Questions mises en avant ici ; la FAQ complete est sur /faq. */
const questionsPhares = ['fonctionnement', 'preter-emprunter', 'securite-paiement', 'verification', 'probleme']

const questions = themesFaq
  .flatMap((theme) => theme.questions)
  .filter((item) => questionsPhares.includes(item.id))
  .sort((a, b) => questionsPhares.indexOf(a.id) - questionsPhares.indexOf(b.id))

export function SectionFaq() {
  return (
    <section id="faq" aria-labelledby="faq-titre" className="bg-bg px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
      <div className="mx-auto grid max-w-screen-2xl gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <EnTeteSection
            id="faq-titre"
            surtitre="FAQ"
            titre="Questions fréquentes"
            description="Les questions les plus posées. Retrouvez toutes les réponses, classées par thème, dans notre FAQ."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/faq" className={classesBouton({ variante: 'navy' })}>
              Toutes les questions
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/contact" className={classesBouton({ variante: 'secondary' })}>
              <Mail size={18} aria-hidden="true" />
              Nous contacter
            </Link>
          </div>
        </div>

        <Accordion
          elements={questions.map((item) => ({
            id: item.id,
            titre: item.question,
            contenu: <p className="max-w-2xl leading-relaxed text-text-muted">{item.reponse}</p>,
          }))}
        />
      </div>
    </section>
  )
}
