import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLogout } from '../features/auth/hooks/useLogout'
import { useAuth } from '../hooks/useAuth'
import { Logo } from './Logo'

export function Navbar() {
  const { utilisateur } = useAuth()
  const { mutate: deconnecter } = useLogout()
  const navigate = useNavigate()
  const [menuOuvert, setMenuOuvert] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClicDehors(evenement: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(evenement.target as Node)) {
        setMenuOuvert(false)
      }
    }

    document.addEventListener('mousedown', onClicDehors)

    return () => document.removeEventListener('mousedown', onClicDehors)
  }, [])

  const onDeconnexion = () => {
    setMenuOuvert(false)
    deconnecter(undefined, { onSuccess: () => navigate('/connexion') })
  }

  const initiales = utilisateur ? `${utilisateur.prenom[0]}${utilisateur.nom[0]}`.toUpperCase() : ''

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-bg">
      <div className="mx-auto flex h-18 max-w-6xl items-center gap-6 px-4">
        <Link to="/" className="inline-flex items-center whitespace-nowrap no-underline" aria-label="Lendly, accueil">
          <Logo size={30} />
        </Link>

        <nav className="hidden flex-1 gap-5 md:flex">
          <Link to="/annonces" className="text-sm font-semibold text-text hover:text-primary">
            Annonces
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {utilisateur ? (
            <>
              <Link
                to="/annonces/creer"
                className="font-semibold whitespace-nowrap text-text hover:text-primary"
              >
                Mettre une annonce
              </Link>
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary-light text-sm font-bold text-primary-hover transition hover:scale-105"
                  onClick={() => setMenuOuvert((ouvert) => !ouvert)}
                  aria-haspopup="menu"
                  aria-expanded={menuOuvert}
                >
                  {utilisateur.photo_profil ? (
                    <img src={utilisateur.photo_profil} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span>{initiales}</span>
                  )}
                </button>
                {menuOuvert && (
                  <div
                    className="absolute top-[calc(100%+8px)] right-0 flex min-w-50 flex-col gap-0.5 rounded-xl border border-border bg-bg p-2 shadow-soft-lg"
                    role="menu"
                  >
                    <Link
                      to="/profil"
                      role="menuitem"
                      onClick={() => setMenuOuvert(false)}
                      className="rounded-lg px-3 py-2 text-text hover:bg-surface"
                    >
                      Mon profil
                    </Link>
                    <Link
                      to="/mes-annonces"
                      role="menuitem"
                      onClick={() => setMenuOuvert(false)}
                      className="rounded-lg px-3 py-2 text-text hover:bg-surface"
                    >
                      Mes annonces
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={onDeconnexion}
                      className="rounded-lg px-3 py-2 text-left text-text hover:bg-surface"
                    >
                      Se deconnecter
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/connexion" className="font-semibold whitespace-nowrap text-text hover:text-primary">
                Connexion
              </Link>
              <Link
                to="/inscription"
                className="min-h-10 rounded-full bg-accent px-4 py-2 font-bold whitespace-nowrap text-white hover:bg-accent-hover"
              >
                S'inscrire
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
