import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogoIcon } from './LogoIcon'
import { useAuth } from '../context/AuthContext'

function NavLink({ to, active, children, className = '' }) {
  return (
    <Link
      to={to}
      className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-[13.5px] font-medium transition-colors ${active ? 'bg-[#1e3a5f] text-slate-100 after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-6 after:-translate-x-1/2 after:rounded-full after:bg-accent after:shadow-[0_0_6px_rgba(99,102,241,.25)]' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-300'} ${className}`}
    >
      {children}
    </Link>
  )
}

export default function PublicNavbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()

  const handleLogout = (e) => {
    e.preventDefault()
    logout()
    navigate('/')
  }

  const path = location.pathname

  return (
    <header className="sticky top-0 z-[100] h-[68px] shrink-0 bg-sidebar shadow-[0_2px_20px_rgba(0,0,0,.30)]">
      <nav className="relative flex h-full items-center px-5 md:px-10">
        <Link to="/about" className="mr-auto flex shrink-0 items-center gap-3 no-underline">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-accent shadow-[0_0_14px_rgba(99,102,241,.25)]">
            <LogoIcon className="h-[18px] w-[18px]" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-100">RestoForge</div>
            <div className="mt-px text-[9px] font-medium uppercase tracking-[.7px] text-slate-500">Est. 2018</div>
          </div>
        </Link>

        <button
          type="button"
          className="p-1.5 text-slate-400 md:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[22px] w-[22px]">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <ul
          className={`absolute left-0 right-0 top-[68px] z-[100] flex list-none flex-col gap-0.5 border-t border-slate-800 bg-sidebar p-3 pb-5 md:static md:flex-row md:items-center md:gap-1 md:border-0 md:p-0 ${open ? 'flex' : 'hidden md:flex'}`}
        >
          <li>
            <NavLink to="/about" active={path === '/about'}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[15px] w-[15px]">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              About Us
            </NavLink>
          </li>
          <li>
            <NavLink to="/parking" active={path === '/parking'}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[15px] w-[15px]">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 17V9h4a3 3 0 0 1 0 6H9" />
              </svg>
              Parking
            </NavLink>
          </li>
          <li>
            <NavLink to="/maps" active={path === '/maps'}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[15px] w-[15px]">
                <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              Maps
            </NavLink>
          </li>
          <li>
            <a
              href="/"
              onClick={handleLogout}
              className="relative flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-[13.5px] font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[15px] w-[15px]">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Logout
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
