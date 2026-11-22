import type { ReactNode } from 'react'
import { Mail, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EMAIL_CONTACT, RESEAUX_SOCIAUX, TELEPHONE_CONTACT, lienTelephone } from '../lib/coordonnees'
import { CONTENEUR } from '../lib/miseEnPage'
import { Logo } from './Logo'

const classeLien =
  'inline-flex min-h-11 items-center gap-2 text-white/75 no-underline transition hover:text-white hover:underline underline-offset-4'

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
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-white/40 hover:bg-white/10"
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

interface LienPied {
  libelle: string
  chemin: string
}

const colonnes: { titre: string; liens: LienPied[] }[] = [
  {
    titre: 'Découvrir',
    liens: [
      { libelle: 'Annonces', chemin: '/annonces' },
      { libelle: 'Comment ça marche', chemin: '/comment-ca-marche' },
      { libelle: 'Notre histoire', chemin: '/notre-histoire' },
    ],
  },
  {
    titre: 'Votre espace',
    liens: [
      { libelle: 'Publier un objet', chemin: '/annonces/creer' },
      { libelle: 'Mes réservations', chemin: '/mes-reservations' },
      { libelle: 'Demandes reçues', chemin: '/demandes-recues' },
      { libelle: 'Messages', chemin: '/messages' },
    ],
  },
  {
    titre: 'Aide',
    liens: [
      { libelle: 'Questions fréquentes', chemin: '/faq' },
      { libelle: 'Nous contacter', chemin: '/contact' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-auto bg-navy text-white/75">
      <div className={`${CONTENEUR} grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-[1.4fr_repeat(4,1fr)]`}>
        <div className="col-span-2 md:col-span-1">
          <Logo size={30} className="text-white" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
            Louez, prêtez et empruntez des objets entre particuliers et professionnels vérifiés.
          </p>
          <div className="mt-5 flex gap-2">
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

        {colonnes.map((colonne) => (
          <nav key={colonne.titre} aria-label={colonne.titre}>
            <h2 className="mb-2 font-sans text-sm font-bold tracking-[0.08em] text-white uppercase">{colonne.titre}</h2>
            <ul className="flex flex-col text-sm">
              {colonne.liens.map((lien) => (
                <li key={lien.chemin}>
                  <Link to={lien.chemin} className={classeLien}>
                    {lien.libelle}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="mb-2 font-sans text-sm font-bold tracking-[0.08em] text-white uppercase">Contact</h2>
          <ul className="flex flex-col text-sm">
            <li>
              <a href={lienTelephone(TELEPHONE_CONTACT)} className={classeLien}>
                <Phone size={16} aria-hidden="true" className="text-accent" />
                {TELEPHONE_CONTACT}
              </a>
            </li>
            <li>
              <a href={`mailto:${EMAIL_CONTACT}`} className={classeLien}>
                <Mail size={16} aria-hidden="true" className="text-accent" />
                {EMAIL_CONTACT}
              </a>
            </li>
            <li>
              <Link to="/contact" className={`${classeLien} font-semibold text-white`}>
                <MessageCircle size={16} aria-hidden="true" className="text-accent" />
                Nous écrire
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div
          className={`${CONTENEUR} flex flex-col items-center justify-between gap-2 py-5 text-sm text-white/70 sm:flex-row`}
        >
          <p>&copy; {new Date().getFullYear()} Lendly. Tous droits réservés.</p>
          <p>Location d’objets entre membres vérifiés, au Maroc.</p>
        </div>
      </div>
    </footer>
  )
}
