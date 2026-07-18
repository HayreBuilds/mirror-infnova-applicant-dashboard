import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, LogOut, Menu, Users, X } from 'lucide-react'

import { useAuth } from '@/auth/AuthContext'
import { initialsOf } from '@/lib/format'
import { Spinner } from '@/components/ui/Spinner'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/applicants', label: 'Applicants', icon: Users, end: false },
]

function navLinkClass(isActive: boolean) {
  return [
    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
    isActive
      ? 'bg-brand-600 text-white shadow-sm'
      : 'text-slate-300 hover:bg-slate-800 hover:text-white',
  ].join(' ')
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
        IN
      </div>
      <div className="leading-tight">
        <p className="text-sm font-semibold text-white">INFNOVA</p>
        <p className="text-[11px] text-slate-400">Applicant Dashboard</p>
      </div>
    </div>
  )
}

function UserPanel({ onLogout, loggingOut }: { onLogout: () => void; loggingOut: boolean }) {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="flex items-center gap-3 border-t border-slate-800 p-4">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-semibold text-white">
        {initialsOf(user.fullName)}
      </div>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-sm font-medium text-white">{user.fullName}</p>
        <p className="truncate text-xs text-slate-400">{user.email}</p>
      </div>
      <button
        type="button"
        onClick={onLogout}
        disabled={loggingOut}
        aria-label="Sign out"
        title="Sign out"
        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-60"
      >
        {loggingOut ? <Spinner className="size-4" /> : <LogOut className="size-4" aria-hidden />}
      </button>
    </div>
  )
}

export function AppLayout() {
  const { logout } = useAuth()
  const location = useLocation()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMobileNavOpen(false)
  }, [location.pathname])

  // Prevent the page behind the drawer from scrolling.
  useEffect(() => {
    document.body.style.overflow = mobileNavOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileNavOpen])

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logout()
    } finally {
      setLoggingOut(false)
    }
  }

  const nav = (
    <nav aria-label="Main navigation" className="flex-1 space-y-1 p-4">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => navLinkClass(isActive)}>
          <Icon className="size-5 shrink-0" aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-svh lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-800 lg:bg-slate-900">
        <div className="fixed flex h-svh w-64 flex-col">
          <div className="border-b border-slate-800 p-4">
            <Brand />
          </div>
          {nav}
          <UserPanel onLogout={handleLogout} loggingOut={loggingOut} />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3 lg:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileNavOpen}
          className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <Menu className="size-5" aria-hidden />
        </button>
      </header>

      {/* Mobile slide-over navigation */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-slate-950/60"
          />
          <div className="absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 p-4">
              <Brand />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {nav}
            <UserPanel onLogout={handleLogout} loggingOut={loggingOut} />
          </div>
        </div>
      )}

      {/* Page content */}
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
