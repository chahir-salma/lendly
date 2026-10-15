import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '../components/RootLayout'
import { ProtectedRoute } from '../context/ProtectedRoute'
import { CreerAnnonce } from '../features/annonces/pages/CreerAnnonce'
import { DetailAnnonce } from '../features/annonces/pages/DetailAnnonce'
import { MesAnnonces } from '../features/annonces/pages/MesAnnonces'
import { Recherche } from '../features/annonces/pages/Recherche'
import { Connexion } from '../features/auth/pages/Connexion'
import { Inscription } from '../features/auth/pages/Inscription'
import { MotDePasseOublie } from '../features/auth/pages/MotDePasseOublie'
import { ReinitialiserMotDePasse } from '../features/auth/pages/ReinitialiserMotDePasse'
import { Accueil } from '../features/landing/pages/Accueil'
import { Profil } from '../features/profil/pages/Profil'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: <Accueil />,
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
        path: '/annonces',
        element: <Recherche />,
      },
      {
        path: '/annonces/:id',
        element: <DetailAnnonce />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/profil',
            element: <Profil />,
          },
          {
            path: '/annonces/creer',
            element: <CreerAnnonce />,
          },
          {
            path: '/mes-annonces',
            element: <MesAnnonces />,
          },
        ],
      },
    ],
  },
])
