
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarCheck,
  Clock,
  CarFront,
  MapPin,
  UserRound,
  Menu,
  ParkingCircle,
} from 'lucide-react'

import { useTheme } from '../context/ThemeContext'

import DashboardSidebar from '../components/DashboardSidebar'
import DashboardHeader from '../components/DashboardHeader'
import DashboardWelcome from '../components/DashboardWelcome'
import StatCard from '../components/StatCard'
import QuickActionCard from '../components/QuickActionCard'
import BookingEmptyState from '../components/BookingEmptyState'

function Dashboard() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Temporary customer name until we connect the user profile API.
  const userName = 'Customer'

  const handleLogout = () => {
    sessionStorage.removeItem('parkhub-token')
    navigate('/login')
  }

  const statistics = [
    {
      title: 'Total Bookings',
      value: 0,
      icon: CalendarCheck,
      description: 'All your reservations',
    },
    {
      title: 'Upcoming Bookings',
      value: 0,
      icon: Clock,
      description: 'Your scheduled parking',
    },
    {
      title: 'Vehicles',
      value: 0,
      icon: CarFront,
      description: 'Registered vehicles',
    },
  ]

  const quickActions = [
    {
      title: 'Find a Parking Spot',
      description: 'Search parking by destination',
      icon: MapPin,
      action: () => navigate('/find-parking'),
    },
    {
      title: 'Manage Your Profile',
      description: 'View your account information',
      icon: UserRound,
      action: () => navigate('/profile'),
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-[#061827] dark:text-white">

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur-xl dark:border-slate-800 dark:bg-[#071a30]/95 lg:hidden">

        <div className="flex items-center gap-2 text-xl font-extrabold">
          <ParkingCircle className="text-cyan-500" />
          Park<span className="text-cyan-500">Hub</span>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation"
          className="rounded-lg p-2 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Menu size={23} />
        </button>
      </header>

      <div className="flex min-h-screen">

        {/* Sidebar Component */}
        <DashboardSidebar
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          theme={theme}
          toggleTheme={toggleTheme}
          handleLogout={handleLogout}
        />

        {/* Main Dashboard Content */}
        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10">

          {/* Header Component */}
          <DashboardHeader
            title="Dashboard Overview"
            subtitle="Customer Portal"
            theme={theme}
            toggleTheme={toggleTheme}
            userName={userName}
          />

          {/* Welcome Component */}
          <DashboardWelcome
            userName={userName}
            onFindParking={() => navigate('/find-parking')}
          />

          {/* Statistics Section */}
          <section className="mb-9">

            <h3 className="mb-4 text-lg font-bold">
              Your Parking Overview
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

              {statistics.map((stat) => (
                <StatCard
                  key={stat.title}
                  title={stat.title}
                  value={stat.value}
                  icon={stat.icon}
                  description={stat.description}
                />
              ))}

            </div>
          </section>

          {/* Recent Bookings */}
          <section className="mb-9 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#102b40]">

            <div className="mb-6 flex items-center justify-between gap-3">

              <div>
                <h3 className="text-lg font-bold">
                  Recent Bookings
                </h3>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Keep track of your parking reservations.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/my-bookings')}
                className="shrink-0 text-sm font-bold text-cyan-600 transition hover:text-cyan-500 dark:text-cyan-400"
              >
                View All
              </button>

            </div>

            {/* Empty State Component */}
            <BookingEmptyState
              onFindParking={() => navigate('/find-parking')}
            />

          </section>

          {/* Quick Actions */}
          <section>

            <h3 className="mb-4 text-lg font-bold">
              Quick Actions
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">

              {quickActions.map((action) => (
                <QuickActionCard
                  key={action.title}
                  title={action.title}
                  description={action.description}
                  icon={action.icon}
                  onClick={action.action}
                />
              ))}

            </div>

          </section>

          {/* Footer */}
          <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-400 dark:border-slate-800">
            © {new Date().getFullYear()} ParkHub. All rights reserved.
          </footer>

        </main>
      </div>
    </div>
  )
}

export default Dashboard
