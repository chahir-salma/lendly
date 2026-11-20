import { useCallback, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCategories } from '../features/annonces/hooks/useCategories'
import { useLogout } from '../features/auth/hooks/useLogout'
import { useAuth } from '../hooks/useAuth'
import { useClicDehors } from '../hooks/useClicDehors'
import { iconeCategorie } from '../lib/categories'
import { Logo } from './Logo'

/** Liens vers les sections de l'accueil (Contact = pied de page, present partout). */
const liensAncres = [
  { libelle: 'Comment ça marche', ancre: 'comment-ca-marche' },
  { libelle: 'À propos', ancre: 'a-propos' },
  { libelle: 'FAQ', ancre: 'faq' },
  { libelle: 'Contact', ancre: 'contact' },
] as const

const classeLienNav =
  'rounded-lg px-3 py-2 text-sm font-semibold text-text no-underline transition hover:bg-primary-light hover:text-primary'
const classeItemMenu =
  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-text no-underline transition hover:bg-primary-light hover:text-primary'

function Chevron({ ouvert }: { ouvert: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      className={`transition-transform ${ouvert ? 'rotate-180' : ''}`}
    >
      <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Navbar() {
  const { utilisateur } = useAuth()
  const { mutate: deconnecter } = useLogout()
  const { data: categories } = useCategories()
  const navigate = useNavigate()

  const [menuProfilOuvert, setMenuProfilOuvert] = useState(false)
  const [menuAnnoncesOuvert, setMenuAnnoncesOuvert] = useState(false)
  const [menuMobileOuvert, setMenuMobileOuvert] = useState(false)

  const menuProfilRef = useRef<HTMLDivElement>(null)
  const menuAnnoncesRef = useRef<HTMLDivElement>(null)
  const menuMobileRef = useRef<HTMLDivElement>(null)

  useClicDehors(
    menuProfilRef,
    useCallback(() => setMenuProfilOuvert(false), []),
  )
  useClicDehors(
    menuAnnoncesRef,
    useCallback(() => setMenuAnnoncesOuvert(false), []),
  )
  useClicDehors(
    menuMobileRef,
    useCallback(() => setMenuMobileOuvert(false), []),
  )

  const fermerTout = () => {
    setMenuProfilOuvert(false)
    setMenuAnnoncesOuvert(false)
    setMenuMobileOuvert(false)
  }

  const onDeconnexion = () => {
    fermerTout()
    deconnecter(undefined, { onSuccess: () => navigate('/connexion') })
  }

  const initiales = utilisateur ? `${utilisateur.prenom[0]}${utilisateur.nom[0]}`.toUpperCase() : ''

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur-md" ref={menuMobileRef}>
      <div className="mx-auto flex h-18 max-w-6xl items-center gap-4 px-4">
        <Link
          to="/"
          onClick={fermerTout}
          className="inline-flex items-center whitespace-nowrap no-underline"
          aria-label="Lendly, accueil"
        >
          <Logo size={30} />
        </Link>

        {/* ---------- Navigation bureau ---------- */}
        <nav aria-label="Navigation principale" className="ml-4 hidden flex-1 items-center gap-1 lg:flex">
          <div className="relative" ref={menuAnnoncesRef}>
            <button
              type="button"
              className={`${classeLienNav} inline-flex items-center gap-1`}
              aria-haspopup="menu"
              aria-expanded={menuAnnoncesOuvert}
              onClick={() => setMenuAnnoncesOuvert((ouvert) => !ouvert)}
            >
              Annonces
              <Chevron ouvert={menuAnnoncesOuvert} />
            </button>
            {menuAnnoncesOuvert && (
              <div className="absolute top-full left-0 pt-2">
                <div
                  role="menu"
                  className="animate-fade-in flex min-w-60 flex-col gap-0.5 rounded-2xl border border-border bg-bg p-2 shadow-soft-lg"
                >
                  <Link
                    to="/annonces"
                    role="menuitem"
                    onClick={fermerTout}
                    className={`${classeItemMenu} font-bold text-primary`}
                  >
                    <span aria-hidden="true">🔎</span>
                    Toutes les annonces
                  </Link>
                  {categories && categories.length > 0 && <hr className="my-1 border-border" />}
                  {categories?.map((categorie) => (
                    <Link
                      key={categorie.id}
                      to={`/annonces?id_categorie=${categorie.id}`}
                      role="menuitem"
                      onClick={fermerTout}
                      className={classeItemMenu}
                    >
                      <span aria-hidden="true">{iconeCategorie(categorie.slug)}</span>
                      {categorie.nom}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {liensAncres.map((lien) => (
            <Link key={lien.ancre} to={{ pathname: '/', hash: `#${lien.ancre}` }} className={classeLienNav}>
              {lien.libelle}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {utilisateur ? (
            <>
              <Link
                to="/annonces/creer"
                className="hidden font-semibold whitespace-nowrap text-text no-underline hover:text-primary sm:inline"
              >
                Mettre une annonce
              </Link>
              <div className="relative" ref={menuProfilRef}>
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary-light text-sm font-bold text-primary-hover transition hover:scale-105"
                  onClick={() => setMenuProfilOuvert((ouvert) => !ouvert)}
                  aria-haspopup="menu"
                  aria-expanded={menuProfilOuvert}
                  aria-label="Menu du compte"
                >
                  {utilisateur.photo_profil ? (
                    <img src={utilisateur.photo_profil} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span>{initiales}</span>
                  )}
                </button>
                {menuProfilOuvert && (
                  <div
                    className="absolute top-[calc(100%+8px)] right-0 flex min-w-50 flex-col gap-0.5 rounded-xl border border-border bg-bg p-2 shadow-soft-lg"
                    role="menu"
                  >
                    <Link to="/profil" role="menuitem" onClick={fermerTout} className={classeItemMenu}>
                      Mon profil
                    </Link>
                    <Link to="/mes-annonces" role="menuitem" onClick={fermerTout} className={classeItemMenu}>
                      Mes annonces
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={onDeconnexion}
                      className={`${classeItemMenu} text-left`}
                    >
                      Se déconnecter
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/connexion"
                className="hidden font-semibold whitespace-nowrap text-text no-underline hover:text-primary sm:inline"
              >
                Connexion
              </Link>
              <Link
                to="/inscription"
                className="inline-flex min-h-10 items-center rounded-full bg-cta px-4 font-bold whitespace-nowrap text-white no-underline transition hover:bg-cta-hover"
              >
                S'inscrire
              </Link>
            </>
          )}

          {/* ---------- Bouton menu mobile ---------- */}
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition hover:bg-primary-light lg:hidden"
            aria-label={menuMobileOuvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuMobileOuvert}
            aria-controls="menu-mobile"
            onClick={() => setMenuMobileOuvert((ouvert) => !ouvert)}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {menuMobileOuvert ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* ---------- Menu mobile ---------- */}
      {menuMobileOuvert && (
        <nav
          id="menu-mobile"
          aria-label="Navigation principale"
          className="animate-fade-in max-h-[calc(100svh-4.5rem)] overflow-y-auto border-t border-border bg-bg px-4 pt-3 pb-6 lg:hidden"
        >
          <p className="mb-1 px-3 text-xs font-bold tracking-wider text-text-muted uppercase">Annonces</p>
          <Link to="/annonces" onClick={fermerTout} className={`${classeItemMenu} min-h-11 font-bold text-primary`}>
            <span aria-hidden="true">🔎</span>
            Toutes les annonces
          </Link>
          <div className="grid grid-cols-2 gap-0.5">
            {categories?.map((categorie) => (
              <Link
                key={categorie.id}
                to={`/annonces?id_categorie=${categorie.id}`}
                onClick={fermerTout}
                className={`${classeItemMenu} min-h-11`}
              >
                <span aria-hidden="true">{iconeCategorie(categorie.slug)}</span>
                {categorie.nom}
              </Link>
            ))}
          </div>

          <hr className="my-3 border-border" />

          {liensAncres.map((lien) => (
            <Link
              key={lien.ancre}
              to={{ pathname: '/', hash: `#${lien.ancre}` }}
              onClick={fermerTout}
              className={`${classeItemMenu} min-h-11 font-semibold`}
            >
              {lien.libelle}
            </Link>
          ))}

          {!utilisateur && (
            <>
              <hr className="my-3 border-border" />
              <Link to="/connexion" onClick={fermerTout} className={`${classeItemMenu} min-h-11 font-semibold`}>
                Connexion
              </Link>
            </>
          )}
          {utilisateur && (
            <>
              <hr className="my-3 border-border" />
              <Link to="/annonces/creer" onClick={fermerTout} className={`${classeItemMenu} min-h-11 font-semibold`}>
                Mettre une annonce
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  )
}
