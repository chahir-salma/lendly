import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { EMAIL_CONTACT, RESEAUX_SOCIAUX, TELEPHONE_CONTACT, lienTelephone } from '../lib/coordonnees'
import { Logo } from './Logo'

const classeLien = 'text-text-muted no-underline transition hover:text-primary'

interface IconeReseauProps {
  href: string
  libelle: string
  children: ReactNode
}

function IconeReseau({ href, libelle, children }: IconeReseauProps) {
  return (
    <a
      href={href}
      aria-label={libelle}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-primary transition hover:border-primary hover:bg-primary-light"
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    </a>
  )
}

export function Footer() {
  return (
    <footer id="contact" className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo size={28} />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-text-muted">
            Louez, prêtez et empruntez des objets entre particuliers et professionnels vérifiés.
          </p>
        </div>

        <nav aria-label="Liens du pied de page">
          <h2 className="mb-3 text-base">Découvrir</h2>
          <ul className="flex flex-col gap-2 text-sm">
            <li>
              <Link to="/annonces" className={classeLien}>
                Annonces
              </Link>
            </li>
            <li>
              <a href="/#comment-ca-marche" className={classeLien}>
                Comment ça marche
              </a>
            </li>
            <li>
              <a href="/#a-propos" className={classeLien}>
                À propos
              </a>
            </li>
            <li>
              <a href="/#faq" className={classeLien}>
                FAQ
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="mb-3 text-base">Contact</h2>
          <ul className="flex flex-col gap-2 text-sm">
            <li>
              <a href={lienTelephone(TELEPHONE_CONTACT)} className={classeLien}>
                <span aria-hidden="true">📞 </span>
                {TELEPHONE_CONTACT}
              </a>
            </li>
            <li>
              <a href={`mailto:${EMAIL_CONTACT}`} className={classeLien}>
                <span aria-hidden="true">✉️ </span>
                {EMAIL_CONTACT}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-base">Suivez-nous</h2>
          <div className="flex gap-2">
            <IconeReseau href={RESEAUX_SOCIAUX.facebook} libelle="Lendly sur Facebook">
              <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
            </IconeReseau>
            <IconeReseau href={RESEAUX_SOCIAUX.instagram} libelle="Lendly sur Instagram">
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </IconeReseau>
            <IconeReseau href={RESEAUX_SOCIAUX.linkedin} libelle="Lendly sur LinkedIn">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
              <rect width="4" height="12" x="2" y="9" />
              <circle cx="4" cy="4" r="2" />
            </IconeReseau>
          </div>
        </div>
      </div>

      <div className="border-t border-border px-4 py-5 text-center text-sm text-text-muted">
        &copy; {new Date().getFullYear()} Lendly. Tous droits réservés.
      </div>
    </footer>
  )
}
