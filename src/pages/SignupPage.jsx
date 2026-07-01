import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BrandPanel from '../components/BrandPanel'
import { apiFetch } from '../api/client'

function pwScore(val) {
  let score = 0
  if (val.length >= 2) score = 1
  if (val.length >= 6 && /[A-Z]/.test(val) && /[0-9]/.test(val)) score = 2
  if (val.length >= 10 && /[A-Z]/.test(val) && /[0-9]/.test(val) && /[^A-Za-z0-9]/.test(val)) score = 3
  return score
}

export default function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState({ type: '', msg: '' })
  const [errors, setErrors] = useState({})

  const score = pwScore(form.password)
  const scoreColors = ['bg-slate-200', 'bg-red-500', 'bg-amber-400', 'bg-green-500']
  const scoreLabels = ['Minimum 2 characters', 'Weak', 'Good', 'Strong']

  const validate = () => {
    const e = {}
    const lenOk = (v, min, max) => v.length >= min && v.length <= max
    if (!lenOk(form.firstName.trim(), 2, 30)) e.firstName = true
    if (!lenOk(form.lastName.trim(), 2, 30)) e.lastName = true
    if (!lenOk(form.username.trim(), 2, 30)) e.username = true
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) || !lenOk(form.email, 2, 100)) e.email = true
    if (!lenOk(form.password, 2, 100)) e.password = true
    if (form.confirmPassword !== form.password || !form.password) e.confirmPassword = true
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSignup = async () => {
    setAlert({ type: '', msg: '' })
    if (!validate()) return

    setLoading(true)
    try {
      const { res, json } = await apiFetch('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      })
      if (!res.ok || !json.success) {
        setAlert({ type: 'error', msg: json.message || 'Failed to create account.' })
        return
      }
      setAlert({ type: 'success', msg: 'Account created successfully! Redirecting to login…' })
      setTimeout(() => navigate('/'), 1800)
    } catch {
      setAlert({ type: 'error', msg: 'Network error — could not reach the server.' })
    } finally {
      setLoading(false)
    }
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  return (
    <div className="flex min-h-screen flex-col bg-sidebar md:flex-row">
      <BrandPanel
        headline={
          <>
            Join the team
            <br />
            running <em>RestoForge</em>
          </>
        }
        description="Create an account to access parking management, reservations, and live navigation tools tailored to your role."
      />

      <div className="flex w-full shrink-0 items-center justify-center overflow-y-auto bg-content px-5 py-8 md:w-[480px]">
        <div className="w-full max-w-[380px] py-6">
          <h2 className="text-[22px] font-bold">Create your account</h2>
          <p className="mb-7 mt-1 text-[13px] text-slate-500">
            Already registered? <Link to="/" className="font-semibold text-accent no-underline">Sign in</Link>
          </p>

          {alert.msg && (
            <div className={`mb-4 rounded-lg border px-3.5 py-2.5 text-[13px] font-medium ${alert.type === 'success' ? 'border-green-300/30 bg-green-500/10 text-green-900' : 'border-red-300/30 bg-red-500/10 text-red-900'}`}>
              {alert.msg}
            </div>
          )}

          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              ['firstName', 'First Name', 'Jane'],
              ['lastName', 'Last Name', 'Doe'],
            ].map(([key, label, ph]) => (
              <div key={key}>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</label>
                <input value={form[key]} onChange={set(key)} placeholder={ph} className={`w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm outline-none focus:border-accent ${errors[key] ? 'border-red-400' : 'border-slate-200'}`} />
              </div>
            ))}
          </div>

          {[
            ['username', 'Username', 'jane_doe'],
            ['email', 'Email', 'jane@example.com', 'email'],
          ].map(([key, label, ph, type = 'text']) => (
            <div key={key} className="mb-4">
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</label>
              <input type={type} value={form[key]} onChange={set(key)} placeholder={ph} className={`w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm outline-none focus:border-accent ${errors[key] ? 'border-red-400' : 'border-slate-200'}`} />
            </div>
          ))}

          <div className="mb-4">
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Password</label>
            <input type="password" value={form.password} onChange={set('password')} className={`w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm outline-none focus:border-accent ${errors.password ? 'border-red-400' : 'border-slate-200'}`} />
            <div className="mt-1 flex gap-1">
              {[0, 1, 2].map((i) => (
                <div key={i} className={`h-[3px] flex-1 rounded-full ${i < score ? scoreColors[score] : 'bg-slate-200'}`} />
              ))}
            </div>
            <span className="text-[11px] text-slate-500">{scoreLabels[score]}</span>
          </div>

          <div className="mb-4">
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Confirm Password</label>
            <input type="password" value={form.confirmPassword} onChange={set('confirmPassword')} className={`w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm outline-none focus:border-accent ${errors.confirmPassword ? 'border-red-400' : 'border-slate-200'}`} />
          </div>

          <button type="button" disabled={loading} onClick={handleSignup} className="w-full rounded-lg bg-accent py-3 text-sm font-bold text-white shadow-lg disabled:opacity-50">
            {loading ? 'Creating…' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  )
}
