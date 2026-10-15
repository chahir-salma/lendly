import { Link } from 'react-router-dom'
import './Footer.css'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <nav>
          <Link to="/annonces">Annonces</Link>
          <a href="/#fonctionnalites">Fonctionnalites</a>
          <a href="/#faq">FAQ</a>
          <a href="/#contact">Contact</a>
        </nav>
        <p>&copy; {new Date().getFullYear()} [Nom]. Tous droits reserves.</p>
      </div>
    </footer>
  )
}
