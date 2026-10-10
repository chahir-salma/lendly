import { createBrowserRouter } from 'react-router-dom'
import { ProtectedRoute } from '../context/ProtectedRoute'
import { Connexion } from '../features/auth/pages/Connexion'
import { Inscription } from '../features/auth/pages/Inscription'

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
    element: <ProtectedRoute />,
    children: [
      {
        path: '/profil',
        element: <div>Profil (a venir)</div>,
      },
    ],
  },
])
