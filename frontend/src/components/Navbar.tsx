import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLogout } from '../features/auth/hooks/useLogout'
import { useAuth } from '../hooks/useAuth'
import './Navbar.css'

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
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-icon" aria-hidden="true">
            🌿
          </span>
          [Nom]
        </Link>

        <nav className="navbar-links">
          <Link to="/annonces">Annonces</Link>
        </nav>

        <div className="navbar-actions">
          {utilisateur ? (
            <>
              <Link to="/annonces/creer" className="btn btn-secondary navbar-cta">
                Mettre une annonce
              </Link>
              <div className="navbar-menu" ref={menuRef}>
                <button
                  type="button"
                  className="navbar-avatar"
                  onClick={() => setMenuOuvert((ouvert) => !ouvert)}
                  aria-haspopup="menu"
                  aria-expanded={menuOuvert}
                >
                  {utilisateur.photo_profil ? (
                    <img src={utilisateur.photo_profil} alt="" />
                  ) : (
                    <span>{initiales}</span>
                  )}
                </button>
                {menuOuvert && (
                  <div className="navbar-dropdown" role="menu">
                    <Link to="/profil" role="menuitem" onClick={() => setMenuOuvert(false)}>
                      Mon profil
                    </Link>
                    <Link to="/mes-annonces" role="menuitem" onClick={() => setMenuOuvert(false)}>
                      Mes annonces
                    </Link>
                    <button type="button" role="menuitem" onClick={onDeconnexion}>
                      Se deconnecter
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/connexion" className="navbar-link-secondary">
                Connexion
              </Link>
              <Link to="/inscription" className="btn btn-primary navbar-cta">
                S'inscrire
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
