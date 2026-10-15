import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCategories } from '../../annonces/hooks/useCategories'
import '../landing.css'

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

// Contenu provisoire base sur le cahier des charges, en attendant le nom
// du site, la charte graphique et les vrais textes (decrits ecran par
// ecran). A ajuster mot a mot une fois fournis.
const fonctionnalites = [
  {
    icone: '🔍',
    titre: 'Annonces et recherche filtree',
    description:
      'Publiez un article a louer ou a preter, et retrouvez facilement ce dont vous avez besoin pres de chez vous.',
  },
  {
    icone: '📅',
    titre: 'Reservation simple',
    description: 'Verifiez les disponibilites et reservez en quelques clics, sans echange de messages interminables.',
  },
  {
    icone: '💬',
    titre: 'Messagerie integree',
    description: 'Echangez directement avec le proprietaire ou l’emprunteur, avant et pendant la reservation.',
  },
  {
    icone: '🔒',
    titre: 'Paiement securise',
    description:
      'Les locations payantes passent par un prestataire de paiement reconnu : aucune donnee bancaire ne transite par nos serveurs.',
  },
  {
    icone: '👛',
    titre: 'Wallet et historique',
    description: 'Suivez votre solde et l’historique de vos transactions directement depuis votre compte.',
  },
  {
    icone: '✅',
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
      <section className="landing-hero">
        <div className="landing-hero-inner">
          <h1>Louez, pretez ou empruntez entre particuliers</h1>
          <p>
            [Nom] met en relation des particuliers pour louer, preter ou emprunter des articles du quotidien, en
            toute confiance.
          </p>
          <form className="landing-recherche" onSubmit={onRechercher}>
            <input name="ville" type="text" placeholder="Dans quelle ville cherchez-vous ?" />
            <button type="submit" className="btn btn-primary btn-inline">
              Rechercher
            </button>
          </form>
        </div>
      </section>

      {categories && categories.length > 0 && (
        <section className="landing-section landing-categories">
          <ul className="landing-chips">
            {categories.map((categorie) => (
              <li key={categorie.id}>
                <Link to={`/annonces?id_categorie=${categorie.id}`} className="landing-chip">
                  <span aria-hidden="true">{iconesParSlug[categorie.slug] ?? '📦'}</span>
                  {categorie.nom}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="fonctionnalites" className="landing-section">
        <h2>Fonctionnalites</h2>
        <ul className="landing-features">
          {fonctionnalites.map((fonctionnalite) => (
            <li key={fonctionnalite.titre} className="landing-feature">
              <span className="landing-feature-icone" aria-hidden="true">
                {fonctionnalite.icone}
              </span>
              <h3>{fonctionnalite.titre}</h3>
              <p>{fonctionnalite.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="faq" className="landing-section">
        <h2>Questions frequentes</h2>
        {questions.map((item) => (
          <details key={item.question} className="landing-faq-item">
            <summary>{item.question}</summary>
            <p>{item.reponse}</p>
          </details>
        ))}
      </section>

      <section id="contact" className="landing-section landing-contact">
        <h2>Contact</h2>
        <p>
          Une question ? Ecrivez-nous a <a href="mailto:contact@example.com">contact@example.com</a>.
        </p>
      </section>
    </div>
  )
}
