import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogoIcon } from './LogoIcon'
import { useAuth } from '../context/AuthContext'

function NavLink({ to, active, children }) {
  return (
    <Link
      to={to}
      className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-[13.5px] font-medium transition-colors ${active ? 'bg-[#1e3a5f] text-slate-100 after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-6 after:-translate-x-1/2 after:rounded-full after:bg-accent' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-300'}`}
    >
      {children}
    </Link>
  )
}

export default function StaffNavbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const path = location.pathname

  const handleLogout = (e) => {
    e.preventDefault()
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-[100] h-[68px] shrink-0 bg-sidebar shadow-[0_2px_20px_rgba(0,0,0,.30)]">
      <nav className="relative flex h-full items-center px-5 md:px-10">
        <Link to="/staff/dropoff" className="mr-auto flex shrink-0 items-center gap-3 no-underline">
          <div className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-accent shadow-[0_0_14px_rgba(99,102,241,.25)]">
            <LogoIcon className="h-[18px] w-[18px]" />
          </div>
          <div>
            <div className="text-base font-bold text-slate-100">RestoForge</div>
            <div className="mt-px text-[9px] font-medium uppercase tracking-[.7px] text-slate-500">Staff Portal</div>
          </div>
        </Link>

        <span className="mr-4 hidden items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.8px] text-indigo-300 sm:inline-flex">
          Transport
        </span>

        <button type="button" className="p-1.5 text-slate-400 md:hidden" aria-label="Toggle menu" onClick={() => setOpen((v) => !v)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[22px] w-[22px]">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <ul className={`absolute left-0 right-0 top-[68px] z-[100] flex list-none flex-col gap-0.5 border-t border-slate-800 bg-sidebar p-3 pb-5 md:static md:flex-row md:items-center md:gap-1 md:border-0 md:p-0 ${open ? 'flex' : 'hidden md:flex'}`}>
          <li>
            <NavLink to="/staff/dropoff" active={path === '/staff/dropoff'}>
              Configure Route
            </NavLink>
          </li>
          <li>
            <NavLink to="/staff/maps" active={path === '/staff/maps'}>
              Maps
            </NavLink>
          </li>
          <li>
            <a href="/" onClick={handleLogout} className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13.5px] font-medium text-red-400 hover:bg-red-500/10">
              Logout
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
