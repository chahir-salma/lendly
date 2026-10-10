import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function ProtectedRoute() {
  const { utilisateur, enChargement } = useAuth()

  if (enChargement) {
    return null
  }

  if (!utilisateur) {
    return <Navigate to="/connexion" replace />
  }

  return <Outlet />
}
