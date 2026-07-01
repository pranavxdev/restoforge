import { createContext, useContext, useMemo, useState } from 'react'
import { getRole, getToken } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getToken())
  const [role, setRole] = useState(() => getRole())

  const login = (newToken, newRole) => {
    localStorage.setItem('authToken', newToken)
    localStorage.setItem('userRole', newRole)
    setToken(newToken)
    setRole(newRole)
  }

  const logout = () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('userRole')
    setToken(null)
    setRole('user')
  }

  const value = useMemo(
    () => ({
      token,
      role,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, role],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export function redirectPathForRole(role) {
  switch (role) {
    case 'admin':
      return '/admin/parking'
    case 'transport':
      return '/staff/dropoff'
    default:
      return '/about'
  }
}
