import { createBrowserRouter } from 'react-router-dom'
import { ProtectedRoute } from '../context/ProtectedRoute'
import { Connexion } from '../features/auth/pages/Connexion'
import { Inscription } from '../features/auth/pages/Inscription'
import { MotDePasseOublie } from '../features/auth/pages/MotDePasseOublie'
import { ReinitialiserMotDePasse } from '../features/auth/pages/ReinitialiserMotDePasse'

// Le profil et les pages de mot de passe oublie remplacent ces elements
// provisoires au fil des prochains commits.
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
        element: <div>Profil (a venir)</div>,
      },
    ],
  },
])
