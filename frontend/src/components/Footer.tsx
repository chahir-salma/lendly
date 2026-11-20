import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-6 text-center text-sm text-text-muted">
        <nav className="mb-2 flex flex-wrap justify-center gap-4">
          <Link to="/annonces" className="hover:text-primary">
            Annonces
          </Link>
          <a href="/#fonctionnalites" className="hover:text-primary">
            Fonctionnalites
          </a>
          <a href="/#faq" className="hover:text-primary">
            FAQ
          </a>
          <a href="/#contact" className="hover:text-primary">
            Contact
          </a>
        </nav>
        <p>&copy; {new Date().getFullYear()} Lendly. Tous droits reserves.</p>
      </div>
    </footer>
  )
}
