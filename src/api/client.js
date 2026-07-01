export const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'https://autoforge2026.onrender.com'

export const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || ''

export function getToken() {
  return localStorage.getItem('authToken') || ''
}

export function getRole() {
  return localStorage.getItem('userRole') || 'user'
}

export async function apiFetch(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const json = await res.json().catch(() => ({}))
  return { res, json }
}
