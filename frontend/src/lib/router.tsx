import { createBrowserRouter } from 'react-router-dom'
import { ProtectedRoute } from '../context/ProtectedRoute'

// Les pages reelles (inscription, connexion, profil...) remplacent ces
// elements au fil des prochains commits ; le routeur est mis en place
// d'abord pour que le contexte d'authentification ait un arbre a proteger.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <div>Accueil</div>,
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
