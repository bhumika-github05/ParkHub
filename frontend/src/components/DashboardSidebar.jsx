
import { NavLink } from 'react-router-dom'
import {
  ParkingCircle,
  LayoutDashboard,
  MapPin,
  CalendarCheck,
  History,
  UserRound,
  LogOut,
  Sun,
  Moon,
  X,
} from 'lucide-react'

function DashboardSidebar({
  mobileMenuOpen,
  setMobileMenuOpen,
  theme,
  toggleTheme,
  handleLogout,
}) {
  const menuItems = [
    {
      name: 'Overview',
      icon: LayoutDashboard,
      path: '/dashboard',
    },
    {
      name: 'Find Parking',
      icon: MapPin,
      path: '/find-parking',
    },
    {
      name: 'My Bookings',
      icon: CalendarCheck,
      path: '/my-bookings',
    },
    {
      name: 'Booking History',
      icon: History,
      path: '/booking-history',
    },
    {
      name: 'My Profile',
      icon: UserRound,
      path: '/profile',
    },
  ]

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white px-5 py-7 transition-transform duration-300 dark:border-slate-800 dark:bg-[#071a30]
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0`}
      >

        {/* Logo */}
        <div className="mb-10 flex items-center justify-between">
          <NavLink
            to="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 text-2xl font-extrabold"
          >
            <ParkingCircle size={30} className="text-cyan-500" />
            Park<span className="text-cyan-500">Hub</span>
          </NavLink>

          <button
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        {/* Menu Heading */}
        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
          Main Menu
        </p>

        {/* Navigation */}
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/dashboard'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/10'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-cyan-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-cyan-400'
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="mt-auto space-y-3">

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="hidden w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:flex"
          >
            {theme === 'dark' ? (
              <Sun size={19} />
            ) : (
              <Moon size={19} />
            )}
            Switch Theme
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
          >
            <LogOut size={19} />
            Logout
          </button>

        </div>
      </aside>

      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}
    </>
  )
}

export default DashboardSidebar
