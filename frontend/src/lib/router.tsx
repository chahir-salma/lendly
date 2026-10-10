import { createBrowserRouter } from 'react-router-dom'
import { ProtectedRoute } from '../context/ProtectedRoute'
import { Connexion } from '../features/auth/pages/Connexion'
import { Inscription } from '../features/auth/pages/Inscription'
import { MotDePasseOublie } from '../features/auth/pages/MotDePasseOublie'
import { ReinitialiserMotDePasse } from '../features/auth/pages/ReinitialiserMotDePasse'
import { Profil } from '../features/profil/pages/Profil'

// La landing page remplacera cet accueil provisoire (etape 9 de la feuille
// de route) ; toutes les autres routes sont les pages reelles de l'etape 2.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <div>Accueil</div>,
  },
  {
    path: '/inscription',
    element: <Inscription />,
  },
  {
    path: '/connexion',
    element: <Connexion />,
  },
  {
    path: '/mot-de-passe-oublie',
    element: <MotDePasseOublie />,
  },
  {
    path: '/reinitialiser-mot-de-passe',
    element: <ReinitialiserMotDePasse />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/profil',
        element: <Profil />,
      },
    ],
  },
])
