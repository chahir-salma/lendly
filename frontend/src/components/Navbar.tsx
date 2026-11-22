import { createElement, useCallback, useRef, useState } from 'react'
import { ChevronDown, Menu, MessageCircle, Search, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useCategories } from '../features/annonces/hooks/useCategories'
import { useNombreMessagesNonLus } from '../features/messagerie/hooks/useMessagerie'
import { ClocheNotifications } from '../features/notifications/components/ClocheNotifications'
import { useLogout } from '../features/auth/hooks/useLogout'
import { useDemandesRecues } from '../features/reservations/hooks/useReservations'
import { useAuth } from '../hooks/useAuth'
import { useClicDehors } from '../hooks/useClicDehors'
import { useTempsReel } from '../hooks/useTempsReel'
import { iconeCategorie } from '../lib/categories'
import { CONTENEUR } from '../lib/miseEnPage'
import { Logo } from './Logo'

/** Pages de contenu du menu principal. */
const liensPages = [
  { libelle: 'Comment ça marche', chemin: '/comment-ca-marche' },
  { libelle: 'Notre histoire', chemin: '/notre-histoire' },
  { libelle: 'Contact', chemin: '/contact' },
] as const

const classeLienNav =
  'rounded-lg px-3 py-2 text-sm font-semibold text-text no-underline transition hover:bg-primary-light hover:text-primary'
const classeItemMenu =
  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-text no-underline transition hover:bg-primary-light hover:text-primary'

export function Navbar() {
  const { utilisateur } = useAuth()
  // Temps reel (messages, notifications) tant qu'un utilisateur est connecte.
  useTempsReel(utilisateur?.id ?? null)
  const { data: demandesRecues } = useDemandesRecues(Boolean(utilisateur))
  const demandesATraiter = demandesRecues?.reservations.filter((demande) => demande.statut === 'en_attente').length ?? 0
  const { data: messagesNonLus = 0 } = useNombreMessagesNonLus(Boolean(utilisateur))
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
      <div className={`flex h-18 items-center gap-4 ${CONTENEUR}`}>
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
              <ChevronDown
                size={16}
                aria-hidden="true"
                className={`transition-transform ${menuAnnoncesOuvert ? 'rotate-180' : ''}`}
              />
            </button>
            {menuAnnoncesOuvert && (
              <div className="absolute top-full left-0 pt-2">
                <div
                  role="menu"
                  className="flex min-w-60 animate-fade-in flex-col gap-0.5 rounded-2xl border border-border bg-bg p-2 shadow-soft-lg"
                >
                  <Link
                    to="/annonces"
                    role="menuitem"
                    onClick={fermerTout}
                    className={`${classeItemMenu} font-bold text-primary`}
                  >
                    <Search size={18} aria-hidden="true" />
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
                      {createElement(iconeCategorie(categorie), {
                        size: 18,
                        'aria-hidden': true,
                        className: 'text-text-muted',
                      })}
                      {categorie.nom}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {liensPages.map((lien) => (
            <Link key={lien.chemin} to={lien.chemin} className={classeLienNav}>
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
              <Link
                to="/messages"
                aria-label={
                  messagesNonLus > 0 ? `Messages, ${messagesNonLus} non lu${messagesNonLus > 1 ? 's' : ''}` : 'Messages'
                }
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition hover:bg-primary-light"
              >
                <MessageCircle size={22} aria-hidden="true" />
                {messagesNonLus > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-cta px-1 text-[11px] font-bold text-white ring-2 ring-bg"
                  >
                    {messagesNonLus > 99 ? '99+' : messagesNonLus}
                  </span>
                )}
              </Link>
              <ClocheNotifications />
              <div className="relative" ref={menuProfilRef}>
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary-light text-sm font-bold text-primary-hover transition hover:scale-105"
                  onClick={() => setMenuProfilOuvert((ouvert) => !ouvert)}
                  aria-haspopup="menu"
                  aria-expanded={menuProfilOuvert}
                  aria-label={
                    demandesATraiter > 0 ? `Menu du compte, ${demandesATraiter} demande(s) à traiter` : 'Menu du compte'
                  }
                >
                  {utilisateur.photo_profil ? (
                    <img src={utilisateur.photo_profil} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span>{initiales}</span>
                  )}
                </button>
                {demandesATraiter > 0 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-cta px-1 text-[11px] font-bold text-white ring-2 ring-bg"
                  >
                    {demandesATraiter}
                  </span>
                )}
                {menuProfilOuvert && (
                  <div
                    className="absolute top-[calc(100%+8px)] right-0 flex min-w-50 flex-col gap-0.5 rounded-xl border border-border bg-bg p-2 shadow-soft-lg"
                    role="menu"
                  >
                    <Link to="/profil" role="menuitem" onClick={fermerTout} className={classeItemMenu}>
                      Mon profil
                    </Link>
                    {utilisateur.statut_kyc !== 'verifie' && (
                      <Link to="/verification" role="menuitem" onClick={fermerTout} className={classeItemMenu}>
                        {utilisateur.statut_kyc === 'en_attente' ? 'Suivi de ma vérification' : 'Vérifier mon identité'}
                        <span aria-hidden="true" className="ml-auto h-2 w-2 rounded-full bg-cta" />
                      </Link>
                    )}
                    <Link to="/mes-annonces" role="menuitem" onClick={fermerTout} className={classeItemMenu}>
                      Mes annonces
                    </Link>
                    <Link to="/mes-reservations" role="menuitem" onClick={fermerTout} className={classeItemMenu}>
                      Mes réservations
                    </Link>
                    <Link to="/messages" role="menuitem" onClick={fermerTout} className={classeItemMenu}>
                      Messages
                      {messagesNonLus > 0 && (
                        <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-cta px-1.5 text-[11px] font-bold text-white">
                          {messagesNonLus}
                        </span>
                      )}
                    </Link>
                    <Link to="/demandes-recues" role="menuitem" onClick={fermerTout} className={classeItemMenu}>
                      Demandes reçues
                      {demandesATraiter > 0 && (
                        <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-cta px-1.5 text-[11px] font-bold text-white">
                          {demandesATraiter}
                        </span>
                      )}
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
            {menuMobileOuvert ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* ---------- Menu mobile ---------- */}
      {menuMobileOuvert && (
        <nav
          id="menu-mobile"
          aria-label="Navigation principale"
          className="max-h-[calc(100svh-4.5rem)] animate-fade-in overflow-y-auto border-t border-border bg-bg px-4 pt-3 pb-6 lg:hidden"
        >
          <p className="mb-1 px-3 text-xs font-bold tracking-wider text-text-muted uppercase">Annonces</p>
          <Link to="/annonces" onClick={fermerTout} className={`${classeItemMenu} min-h-11 font-bold text-primary`}>
            <Search size={18} aria-hidden="true" />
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
                {createElement(iconeCategorie(categorie), {
                  size: 18,
                  'aria-hidden': true,
                  className: 'text-text-muted',
                })}
                {categorie.nom}
              </Link>
            ))}
          </div>

          <hr className="my-3 border-border" />

          {liensPages.map((lien) => (
            <Link
              key={lien.chemin}
              to={lien.chemin}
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
