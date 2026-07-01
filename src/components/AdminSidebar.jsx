import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogoIcon } from './LogoIcon'
import { useAuth } from '../context/AuthContext'

function NavItem({ to, active, icon, label }) {
  return (
    <Link
      to={to}
      className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? 'bg-[#1e3a5f] text-slate-100 before:absolute before:left-0 before:top-1/2 before:h-[60%] before:w-[3px] before:-translate-y-1/2 before:rounded-r before:bg-accent before:shadow-[0_0_8px_rgba(99,102,241,.30)]' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-300'}`}
    >
      {icon}
      <span className="max-md:sr-only">{label}</span>
    </Link>
  )
}

export default function AdminSidebar() {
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
    <aside className="z-10 flex w-16 shrink-0 flex-col bg-sidebar shadow-[4px_0_24px_rgba(0,0,0,.25)] md:w-60">
      <div className="border-b border-white/5 px-3 py-4 md:px-[22px] md:py-7">
        <Link to="/admin/parking" className="flex items-center justify-center gap-3 md:justify-start">
          <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-accent shadow-[0_0_16px_rgba(99,102,241,.30)]">
            <LogoIcon className="h-5 w-5" />
          </div>
          <div className="hidden md:block">
            <div className="text-[15px] font-bold text-slate-100">RestoForge</div>
            <div className="text-[10px] font-medium uppercase tracking-[.6px] text-slate-400">Management</div>
          </div>
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        <div className="hidden px-2.5 pb-2 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 md:block">
          Navigation
        </div>
        <NavItem
          to="/admin/parking"
          active={path === '/admin/parking'}
          label="View Parkings"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[18px] w-[18px]">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
            </svg>
          }
        />
        <NavItem
          to="/admin/reservations"
          active={path === '/admin/reservations'}
          label="Make Reservation"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[18px] w-[18px]">
              <path d="M12 5v14M5 12h14" />
            </svg>
          }
        />
      </nav>

      <div className="border-t border-white/5 p-3">
        <a
          href="/"
          onClick={handleLogout}
          className="flex items-center justify-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 md:justify-start"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-[18px] w-[18px]">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span className="max-md:sr-only">Logout</span>
        </a>
      </div>
    </aside>
  )
}
