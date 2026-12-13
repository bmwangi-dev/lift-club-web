import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Home, CreditCard, ScanLine, Users, Receipt, LogOut } from 'lucide-react'
import Logo from '../components/Logo'
import { useStore } from './store'

const tabs = {
  member: [['/app/member', Home, 'Pass'], ['/app/member/plans', CreditCard, 'Plans']],
  staff: [['/app/admin', ScanLine, 'Scan'], ['/app/admin/members', Users, 'Members'], ['/app/admin/payments', Receipt, 'Payments']],
}

// Phone-width frame: fills the screen in the APK, shows as a phone column on desktop browsers.
export default function Shell({ role }) {
  const { session, logout } = useStore()
  const nav = useNavigate()
  if (session?.role !== role) return <Navigate to="/app/login" replace />
  return (
    <div className="min-h-dvh bg-black/40 flex justify-center">
      <div className="relative w-full max-w-md min-h-dvh bg-forest flex flex-col sm:my-4 sm:min-h-[min(860px,calc(100dvh-2rem))] sm:rounded-[2.5rem] sm:ring-8 sm:ring-black overflow-hidden">
        <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
          <Logo size={32} />
          <button aria-label="Sign out" onClick={() => { logout(); nav('/app/login') }} className="p-2 rounded-lg text-beige/70 hover:text-cream"><LogOut size={20} /></button>
        </header>
        <main className="flex-1 overflow-y-auto px-5 pb-28"><Outlet /></main>
        <nav className="absolute bottom-0 inset-x-0 bg-pine/95 backdrop-blur border-t border-white/10 flex pb-[env(safe-area-inset-bottom)]">
          {tabs[role].map(([to, Icon, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `flex-1 flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${isActive ? 'text-lc-orange' : 'text-beige/60'}`}>
              <Icon size={22} />{label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
