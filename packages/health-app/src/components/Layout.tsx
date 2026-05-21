import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, Apple, Dumbbell, TrendingUp, Target,
  User, Bot, Link, Menu, X,
} from 'lucide-react'
import { useState } from 'react'

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/nutrition', icon: Apple, label: 'Nutrition' },
  { to: '/workouts', icon: Dumbbell, label: 'Workouts' },
  { to: '/progress', icon: TrendingUp, label: 'Progress' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/ai', icon: Bot, label: 'AI Coach' },
  { to: '/connect', icon: Link, label: 'Connect Apps' },
  { to: '/profile', icon: User, label: 'Profile' },
]

export default function Layout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-20 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:relative z-30 md:z-auto flex flex-col w-64 h-full bg-gray-900 border-r border-gray-800 transition-transform duration-200
          ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-800">
          <span className="text-2xl">🥗</span>
          <div>
            <p className="font-bold text-white text-sm leading-tight">Salad Health</p>
            <p className="text-xs text-emerald-400">Your personal coach</p>
          </div>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-3 text-sm transition-colors
                ${isActive
                  ? 'bg-emerald-500/10 text-emerald-400 border-r-2 border-emerald-500'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-gray-800">
          <p className="text-xs text-gray-600">Data stored locally on device</p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="md:hidden flex items-center gap-3 px-4 py-3 bg-gray-900 border-b border-gray-800">
          <button onClick={() => setOpen(true)} className="text-gray-400 hover:text-white">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="font-bold text-white">Salad Health</span>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
