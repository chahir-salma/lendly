import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '../components/RootLayout'
import { ProtectedRoute } from '../context/ProtectedRoute'
import { CreerAnnonce } from '../features/annonces/pages/CreerAnnonce'
import { DetailAnnonce } from '../features/annonces/pages/DetailAnnonce'
import { MesAnnonces } from '../features/annonces/pages/MesAnnonces'
import { Messagerie } from '../features/messagerie/pages/Messagerie'
import { NouveauMessage } from '../features/messagerie/pages/NouveauMessage'
import { ModifierAnnonce } from '../features/annonces/pages/ModifierAnnonce'
import { Recherche } from '../features/annonces/pages/Recherche'
import { Connexion } from '../features/auth/pages/Connexion'
import { Inscription } from '../features/auth/pages/Inscription'
import { MotDePasseOublie } from '../features/auth/pages/MotDePasseOublie'
import { ReinitialiserMotDePasse } from '../features/auth/pages/ReinitialiserMotDePasse'
import { Faq } from '../features/aide/pages/Faq'
import { Contact } from '../features/contact/pages/Contact'
import { Accueil } from '../features/landing/pages/Accueil'
import { CommentCaMarche } from '../features/landing/pages/CommentCaMarche'
import { NotreHistoire } from '../features/landing/pages/NotreHistoire'
import { Profil } from '../features/profil/pages/Profil'
import { DemandesRecues } from '../features/reservations/pages/DemandesRecues'
import { MesReservations } from '../features/reservations/pages/MesReservations'
import { Verification } from '../features/verification/pages/Verification'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: <Accueil />,
      },
      {
        path: '/comment-ca-marche',
        element: <CommentCaMarche />,
      },
      {
        path: '/notre-histoire',
        element: <NotreHistoire />,
      },
      {
        path: '/contact',
        element: <Contact />,
      },
      {
        path: '/faq',
        element: <Faq />,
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
            path: '/annonces/:id/modifier',
            element: <ModifierAnnonce />,
          },
          {
            path: '/verification',
            element: <Verification />,
          },
          {
            path: '/demandes-recues',
            element: <DemandesRecues />,
          },
          {
            path: '/mes-reservations',
            element: <MesReservations />,
          },
          {
            path: '/mes-annonces',
            element: <MesAnnonces />,
          },
          {
            path: '/messages',
            element: <Messagerie />,
          },
          {
            path: '/messages/nouveau',
            element: <NouveauMessage />,
          },
          {
            path: '/messages/:id',
            element: <Messagerie />,
          },
        ],
      },
    ],
  },
])
