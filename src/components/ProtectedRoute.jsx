import { Navigate } from 'react-router-dom'
import { useAuth, redirectPathForRole } from '../context/AuthContext'

export function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, role } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  if (roles && !roles.includes(role)) {
    return <Navigate to={redirectPathForRole(role)} replace />
  }

  return children
}

export function GuestRoute({ children }) {
  const { isAuthenticated, role } = useAuth()
  if (isAuthenticated) {
    return <Navigate to={redirectPathForRole(role)} replace />
  }
  return children
}
