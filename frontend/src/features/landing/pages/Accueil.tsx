import { Link } from 'react-router-dom'
import '../landing.css'

// Contenu provisoire base sur le cahier des charges, en attendant le nom
// du site, la charte graphique et les vrais textes (decrits ecran par
// ecran). A ajuster mot a mot une fois fournis.
const fonctionnalites = [
  {
    titre: 'Annonces et recherche filtree',
    description: 'Publiez un article a louer ou a preter, et retrouvez facilement ce dont vous avez besoin pres de chez vous.',
  },
  {
    titre: 'Reservation simple',
    description: 'Verifiez les disponibilites et reservez en quelques clics, sans echange de messages interminables.',
  },
  {
    titre: 'Messagerie integree',
    description: 'Echangez directement avec le proprietaire ou l’emprunteur, avant et pendant la reservation.',
  },
  {
    titre: 'Paiement securise',
    description: 'Les locations payantes passent par un prestataire de paiement reconnu : aucune donnee bancaire ne transite par nos serveurs.',
  },
  {
    titre: 'Wallet et historique',
    description: 'Suivez votre solde et l’historique de vos transactions directement depuis votre compte.',
  },
  {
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
  return (
    <div>
      <header className="landing-header">
        <Link to="/" className="landing-logo">
          [Nom]
        </Link>
        <nav className="landing-nav">
          <Link to="/annonces">Annonces</Link>
          <a href="#fonctionnalites">Fonctionnalites</a>
          <a href="#faq">FAQ</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="landing-header-actions">
          <Link to="/connexion" className="btn btn-secondary">
            Connexion
          </Link>
          <Link to="/inscription" className="btn btn-primary">
            S'inscrire
          </Link>
        </div>
      </header>

      <section className="landing-section landing-hero">
        <h1>Louez, pretez ou empruntez entre particuliers</h1>
        <p>
          [Nom] met en relation des particuliers pour louer, preter ou emprunter des articles du quotidien, en
          toute confiance.
        </p>
        <div className="landing-hero-actions">
          <Link to="/annonces" className="btn btn-primary">
            Voir les annonces
          </Link>
          <Link to="/inscription" className="btn btn-secondary">
            Creer un compte
          </Link>
        </div>
      </section>

      <section id="fonctionnalites" className="landing-section">
        <h2>Fonctionnalites</h2>
        <ul className="landing-features">
          {fonctionnalites.map((fonctionnalite) => (
            <li key={fonctionnalite.titre} className="landing-feature">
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
          Une question ? Ecrivez-nous a{' '}
          <a href="mailto:contact@example.com">contact@example.com</a>.
        </p>
      </section>

      <footer className="landing-footer">
        <nav>
          <a href="#fonctionnalites">Fonctionnalites</a>
          <a href="#faq">FAQ</a>
          <a href="#contact">Contact</a>
        </nav>
        <p>&copy; {new Date().getFullYear()} [Nom]. Tous droits reserves.</p>
      </footer>
    </div>
  )
}
