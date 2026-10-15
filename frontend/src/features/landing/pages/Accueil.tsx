import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { pastelBadgeClass, pastelColorClass, pastelForId } from '../../../lib/pastels'
import type { Pastel } from '../../../lib/pastels'
import { useCategories } from '../../annonces/hooks/useCategories'

const iconesParSlug: Record<string, string> = {
  outillage: '🛠️',
  electromenager: '🧺',
  electronique: '📷',
  'sport-loisirs': '🚲',
  mode: '👗',
  puericulture: '🍼',
  vehicules: '🚗',
  autre: '📦',
}

const borderClasses: Record<Pastel, string> = {
  mint: 'border-t-mint',
  peach: 'border-t-peach',
  butter: 'border-t-butter',
  sky: 'border-t-sky',
}

// Contenu provisoire base sur le cahier des charges, en attendant le nom
// du site, la charte graphique et les vrais textes (decrits ecran par
// ecran). A ajuster mot a mot une fois fournis.
const fonctionnalites = [
  {
    icone: '🔍',
    pastel: 'mint' as Pastel,
    titre: 'Annonces et recherche filtree',
    description:
      'Publiez un article a louer ou a preter, et retrouvez facilement ce dont vous avez besoin pres de chez vous.',
  },
  {
    icone: '📅',
    pastel: 'peach' as Pastel,
    titre: 'Reservation simple',
    description: 'Verifiez les disponibilites et reservez en quelques clics, sans echange de messages interminables.',
  },
  {
    icone: '💬',
    pastel: 'sky' as Pastel,
    titre: 'Messagerie integree',
    description: 'Echangez directement avec le proprietaire ou l’emprunteur, avant et pendant la reservation.',
  },
  {
    icone: '🔒',
    pastel: 'butter' as Pastel,
    titre: 'Paiement securise',
    description:
      'Les locations payantes passent par un prestataire de paiement reconnu : aucune donnee bancaire ne transite par nos serveurs.',
  },
  {
    icone: '👛',
    pastel: 'mint' as Pastel,
    titre: 'Wallet et historique',
    description: 'Suivez votre solde et l’historique de vos transactions directement depuis votre compte.',
  },
  {
    icone: '✅',
    pastel: 'peach' as Pastel,
    titre: 'Identite verifiee',
    description: 'Chaque utilisateur peut verifier son identite (CIN et selfie), validee manuellement par un administrateur.',
  },
] as const

const questions = [
  {
    question: 'Comment fonctionne [Nom] ?',
    reponse:
      'Vous creez une annonce pour un article a louer ou a preter, ou vous recherchez un article disponible pres de vous, puis vous reservez directement depuis la plateforme.',
  },
  {
    question: 'Les paiements sont-ils securises ?',
    reponse:
      'Oui : les paiements en ligne passent par un prestataire de paiement securise. [Nom] ne stocke jamais vos informations bancaires.',
  },
  {
    question: 'Comment est verifiee l’identite des utilisateurs ?',
    reponse:
      'Chaque utilisateur peut soumettre sa CIN et un selfie ; un administrateur valide ou refuse manuellement la demande.',
  },
  {
    question: 'Que faire en cas de probleme avec une reservation ?',
    reponse:
      'Vous pouvez ouvrir un litige directement depuis votre reservation : une equipe d’administration le prend en charge.',
  },
] as const

export function Accueil() {
  const navigate = useNavigate()
  const { data: categories } = useCategories()

  const onRechercher = (evenement: FormEvent<HTMLFormElement>) => {
    evenement.preventDefault()
    const ville = new FormData(evenement.currentTarget).get('ville')
    const parametres = ville ? `?ville=${encodeURIComponent(String(ville))}` : ''
    navigate(`/annonces${parametres}`)
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-surface to-bg px-4 pt-16 pb-12 text-center">
        <span
          aria-hidden="true"
          className="animate-blob-float absolute -top-36 -left-24 h-96 w-96 rounded-full bg-mint opacity-70 blur-[60px]"
        />
        <span
          aria-hidden="true"
          className="animate-blob-float absolute -right-20 -bottom-36 h-80 w-80 rounded-full bg-peach opacity-70 blur-[60px] [animation-delay:-6s]"
        />
        <div className="relative z-10 mx-auto max-w-2xl">
          <span className={`${pastelBadgeClass('mint')} animate-fade-in-up`}>🌿 Louer, preter, emprunter</span>
          <h1 className="animate-fade-in-up mt-4 mb-3 text-4xl leading-tight sm:text-5xl [animation-delay:0.1s]">
            Donnez une seconde vie a vos objets
          </h1>
          <p className="animate-fade-in-up mx-auto mb-6 max-w-lg text-lg leading-relaxed text-text-muted [animation-delay:0.2s]">
            [Nom] met en relation des particuliers pour louer, preter ou emprunter des articles du quotidien, pres de
            chez vous.
          </p>
          <form
            onSubmit={onRechercher}
            className="animate-fade-in-up mx-auto flex max-w-lg flex-col gap-2 rounded-full border border-border bg-bg p-2 shadow-soft-lg transition focus-within:-translate-y-0.5 focus-within:shadow-[0_12px_40px_rgba(0,0,0,0.12),0_0_0_4px_var(--color-primary-light)] sm:flex-row [animation-delay:0.3s]"
          >
            <input
              name="ville"
              type="text"
              placeholder="Dans quelle ville cherchez-vous ?"
              className="min-h-11 flex-1 rounded-full border-none bg-transparent px-4 text-text placeholder:text-text-muted focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 font-bold text-white transition hover:bg-primary-hover"
            >
              Rechercher
            </button>
          </form>

          {categories && categories.length > 0 && (
            <div className="animate-fade-in-up mt-7 flex flex-wrap justify-center gap-2 [animation-delay:0.4s]">
              {categories.map((categorie, index) => (
                <Link
                  key={categorie.id}
                  to={`/annonces?id_categorie=${categorie.id}`}
                  className={pastelBadgeClass(
                    pastelForId(index),
                    'no-underline transition hover:-translate-y-0.5 hover:shadow-soft',
                  )}
                >
                  <span aria-hidden="true">{iconesParSlug[categorie.slug] ?? '📦'}</span>
                  {categorie.nom}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="fonctionnalites" className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="relative mb-6 pb-3 text-center text-[28px] after:absolute after:bottom-0 after:left-1/2 after:h-[3px] after:w-12 after:-translate-x-1/2 after:rounded-full after:bg-primary after:opacity-60 after:content-['']">
          Fonctionnalites
        </h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fonctionnalites.map((fonctionnalite) => (
            <li
              key={fonctionnalite.titre}
              className={`group rounded-2xl border-t-[3px] bg-bg p-5 shadow-soft transition hover:-translate-y-1 hover:shadow-soft-lg ${borderClasses[fonctionnalite.pastel]}`}
            >
              <span
                aria-hidden="true"
                className={`mb-3 inline-flex h-13 w-13 items-center justify-center rounded-2xl text-2xl transition group-hover:-rotate-3 group-hover:scale-110 ${pastelColorClass(fonctionnalite.pastel)}`}
              >
                {fonctionnalite.icone}
              </span>
              <h3 className="mb-1 text-[17px]">{fonctionnalite.titre}</h3>
              <p className="m-0 text-sm leading-relaxed text-text-muted">{fonctionnalite.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="faq" className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="relative mb-6 pb-3 text-center text-[28px] after:absolute after:bottom-0 after:left-1/2 after:h-[3px] after:w-12 after:-translate-x-1/2 after:rounded-full after:bg-primary after:opacity-60 after:content-['']">
          Questions frequentes
        </h2>
        {questions.map((item) => (
          <details key={item.question} className="group border-b border-border py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-1 text-base font-bold transition hover:text-primary">
              {item.question}
              <span
                aria-hidden="true"
                className="shrink-0 text-xl font-normal text-primary transition-transform duration-300 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="animate-fade-in mt-3 leading-7 text-text-muted">{item.reponse}</p>
          </details>
        ))}
      </section>

      <section id="contact" className="mx-auto max-w-5xl px-4 pt-14 pb-20 text-center">
        <h2 className="relative mb-6 pb-3 text-center text-[28px] after:absolute after:bottom-0 after:left-1/2 after:h-[3px] after:w-12 after:-translate-x-1/2 after:rounded-full after:bg-primary after:opacity-60 after:content-['']">
          Contact
        </h2>
        <p className="text-base text-text-muted">
          Une question ? Ecrivez-nous a{' '}
          <a
            href="mailto:contact@example.com"
            className="border-b border-transparent font-semibold text-primary no-underline transition hover:border-primary"
          >
            contact@example.com
          </a>
          .
        </p>
      </section>
    </div>
  )
}
