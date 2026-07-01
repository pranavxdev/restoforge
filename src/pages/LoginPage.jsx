import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BrandPanel from '../components/BrandPanel'
import { apiFetch } from '../api/client'
import { useAuth, redirectPathForRole } from '../context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState('')
  const [errors, setErrors] = useState({})

  const handleLogin = async () => {
    setAlert('')
    const nextErrors = {}
    if (!username.trim()) nextErrors.username = 'Username is required.'
    if (!password) nextErrors.password = 'Password is required.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    try {
      const { res, json } = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password }),
      })
      if (!res.ok || !json.success) {
        setAlert(json.message || 'Invalid credentials. Please try again.')
        return
      }
      login(json.token, json.role)
      navigate(redirectPathForRole(json.role))
    } catch {
      setAlert('Network error — could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-sidebar md:flex-row">
      <BrandPanel
        headline={
          <>
            Everything your
            <br />
            restaurant needs,
            <br />
            <em>in one place</em>
          </>
        }
        description="Live parking maps, reservation management, map routing, and more — built for the RestoForge team."
      />

      <div className="flex w-full shrink-0 items-center justify-center bg-content px-6 py-10 md:w-[460px] md:px-8">
        <div className="w-full max-w-[380px]">
          <h2 className="text-[22px] font-bold tracking-tight text-slate-900">Welcome back</h2>
          <p className="mb-8 mt-1 text-[13px] text-slate-500">
            Don&apos;t have an account? <Link to="/signup" className="font-semibold text-accent no-underline hover:underline">Sign up</Link>
          </p>

          {alert && (
            <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-300/30 bg-red-500/10 px-3.5 py-2.5 text-[13px] font-medium text-red-900">
              {alert}
            </div>
          )}

          <div className="mb-4">
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              placeholder="your_username"
              autoComplete="username"
              className={`w-full rounded-lg border-[1.5px] px-3.5 py-2.5 pl-10 text-sm outline-none focus:border-accent focus:ring-[3px] focus:ring-indigo-500/30 ${errors.username ? 'border-red-400' : 'border-slate-200'}`}
            />
            {errors.username && <span className="mt-1 block text-[11px] text-red-500">{errors.username}</span>}
          </div>

          <div className="mb-5">
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                placeholder="••••••••"
                autoComplete="current-password"
                className={`w-full rounded-lg border-[1.5px] px-3.5 py-2.5 text-sm outline-none focus:border-accent focus:ring-[3px] focus:ring-indigo-500/30 ${errors.password ? 'border-red-400' : 'border-slate-200'}`}
              />
              <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showPass ? '🙈' : '👁'}
              </button>
            </div>
            {errors.password && <span className="mt-1 block text-[11px] text-red-500">{errors.password}</span>}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleLogin}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-3 text-sm font-bold text-white shadow-[0_4px_16px_rgba(99,102,241,.30)] disabled:opacity-50"
          >
            {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" /> : 'Sign in'}
          </button>

          <div className="my-5 flex items-center gap-3 text-[11px] text-slate-300 before:h-px before:flex-1 before:bg-slate-200 after:h-px after:flex-1 after:bg-slate-200">or</div>

          <p className="text-center text-[13px] text-slate-500">
            New to RestoForge? <Link to="/signup" className="font-semibold text-accent no-underline hover:underline">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
