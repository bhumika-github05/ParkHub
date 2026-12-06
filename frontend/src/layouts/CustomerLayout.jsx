
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  MapPin,
  CalendarCheck,
  History,
  UserRound,
  LogOut,
  ParkingCircle,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

import { useTheme } from '../context/ThemeContext'
import DashboardHeader from '../components/DashboardHeader'

function CustomerLayout() {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const userName = 'Customer'

  const navigationItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Find Parking', path: '/find-parking', icon: MapPin },
    { name: 'My Bookings', path: '/my-bookings', icon: CalendarCheck },
    { name: 'Booking History', path: '/booking-history', icon: History },
    { name: 'My Profile', path: '/profile', icon: UserRound },
  ]

  const pageTitles = {
    '/dashboard': 'Dashboard Overview',
    '/find-parking': 'Find Parking',
    '/my-bookings': 'My Bookings',
    '/booking-history': 'Booking History',
    '/profile': 'My Profile',
  }

  const getPageTitle = () => {
    const path = location.pathname

    if (path.startsWith('/parking-details')) return 'Parking Details'
    if (path === '/booking') return 'Complete Your Booking'
    if (path === '/payment') return 'Payment'
    if (path === '/booking-confirmation') return 'Booking Confirmation'

    return pageTitles[path] || 'Customer Portal'
  }

  const isNavigationActive = (path) => {
    if (path === '/find-parking') {
      return (
        location.pathname === '/find-parking' ||
        location.pathname.startsWith('/parking-details') ||
        location.pathname === '/booking' ||
        location.pathname === '/payment' ||
        location.pathname === '/booking-confirmation'
      )
    }

    if (path === '/my-bookings') {
      return (
        location.pathname === '/my-bookings' ||
        location.pathname === '/booking-history'
      )
    }

    return location.pathname === path
  }

  const handleLogout = () => {
    sessionStorage.removeItem('parkhub-token')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#061827] dark:text-white">

      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#0B2235] lg:hidden">

        <div className="flex items-center gap-2">
          <ParkingCircle size={29} className="text-cyan-500" />

          <span className="text-xl font-extrabold">
            Park <span className="text-cyan-500">Hub</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

      </header>

      <div className="flex min-h-screen">

        {/* Shared Sidebar */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-50 flex w-[280px] shrink-0 flex-col
            border-r border-slate-200 bg-white transition-transform duration-300
            dark:border-slate-800 dark:bg-[#091D31]
            lg:static lg:translate-x-0
            ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
        >

          {/* Logo */}
          <div className="flex h-24 shrink-0 items-center gap-3 px-6">
            <ParkingCircle size={34} className="text-cyan-500" />

            <h1 className="text-2xl font-extrabold tracking-tight">
              Park <span className="text-cyan-500">Hub</span>
            </h1>
          </div>

          {/* Navigation */}
          <div className="flex-1 px-5 pt-7">

            <p className="mb-5 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
              Main Menu
            </p>

            <nav className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon
                const active = isNavigationActive(item.path)

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`
                      flex items-center gap-4 rounded-xl px-4 py-3.5
                      text-sm font-semibold transition-all duration-200
                      ${
                        active
                          ? 'bg-cyan-500 text-[#061827] shadow-lg shadow-cyan-500/20'
                          : 'text-slate-500 hover:bg-slate-100 hover:text-cyan-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-cyan-400'
                      }
                    `}
                  >
                    <Icon size={20} />
                    {item.name}
                  </NavLink>
                )
              })}
            </nav>

          </div>

          {/* Bottom Actions */}
          <div className="shrink-0 px-5 pb-7">

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-sm font-semibold text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
            >
              <LogOut size={20} />
              Logout
            </button>

          </div>

        </aside>

        {/* Mobile Overlay */}
        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          />
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1">

          <div className="min-h-screen">

            {/* Shared Top Header */}
            <div className="px-5 pt-6 sm:px-8 lg:px-10">
              <DashboardHeader
                title={getPageTitle()}
                subtitle="Customer Portal"
                theme={theme}
                toggleTheme={toggleTheme}
                userName={userName}
              />
            </div>

            {/* Individual Page Content */}
            <Outlet />

          </div>

        </main>

      </div>
    </div>
  )
}

export default CustomerLayout
