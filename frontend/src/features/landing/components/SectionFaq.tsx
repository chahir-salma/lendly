import { Mail, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EnTeteSection } from './EnTeteSection'

const questions = [
  {
    question: 'Comment fonctionne Lendly ?',
    reponse:
      'Vous mettez un objet en location en fixant son prix par jour, ou vous recherchez un objet disponible près de vous. Le propriétaire reçoit votre demande et a 24 h pour y répondre. Tout se passe sur la plateforme : réservation, messagerie et paiement.',
  },
  {
    question: 'Faut-il choisir entre prêter et emprunter ?',
    reponse:
      'Non. Un même compte permet de prêter et d’emprunter : il suffit de choisir « Je prête » ou « J’emprunte » selon votre besoin du moment.',
  },
  {
    question: 'Les paiements sont-ils sécurisés ?',
    reponse:
      'Oui. Les paiements en ligne passent par un prestataire de paiement sécurisé. Lendly ne stocke jamais vos informations bancaires.',
  },
  {
    question: 'Comment est vérifiée l’identité des membres ?',
    reponse:
      'Chaque membre envoie sa CIN et un selfie, qui sont contrôlés par notre équipe. S’il manque une pièce ou qu’elle est illisible, nous vous indiquons quoi renvoyer.',
  },
  {
    question: 'Que faire en cas de problème avec une réservation ?',
    reponse:
      'Vous pouvez ouvrir un litige directement depuis votre réservation. Notre équipe le prend en charge et vous accompagne jusqu’à la résolution.',
  },
] as const

export function SectionFaq() {
  return (
    <section id="faq" aria-labelledby="faq-titre" className="bg-bg px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
      <div className="mx-auto grid max-w-screen-2xl gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <EnTeteSection
            id="faq-titre"
            surtitre="FAQ"
            titre="Questions fréquentes"
            description="Vous ne trouvez pas votre réponse ? Notre équipe vous répond."
          />
          <Link
            to="/contact"
            className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-primary px-6 font-bold text-primary no-underline transition hover:bg-navy hover:text-white"
          >
            <Mail size={18} aria-hidden="true" />
            Nous contacter
          </Link>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {questions.map((item) => (
            <details key={item.question} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-xl font-bold text-ink transition hover:text-primary [&::-webkit-details-marker]:hidden">
                {item.question}
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-primary transition duration-300 group-open:rotate-45 group-open:border-transparent group-open:bg-navy group-open:text-white">
                  <Plus size={18} aria-hidden="true" />
                </span>
              </summary>
              <p className="mt-4 max-w-2xl animate-fade-in pr-14 leading-relaxed text-text-muted">{item.reponse}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
