
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  IndianRupee,
  MapPin,
  UserRound,
} from 'lucide-react'

import api from '../services/api'

import DashboardWelcome from '../components/DashboardWelcome'
import StatCard from '../components/StatCard'
import QuickActionCard from '../components/QuickActionCard'
import BookingEmptyState from '../components/BookingEmptyState'

function Dashboard() {
  const navigate = useNavigate()

  const [userName, setUserName] = useState('')
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError('')

        const [profileResponse, bookingsResponse] = await Promise.all([
          api.get('/auth/profile'),
          api.get('/bookings/my-bookings'),
        ])

        // Get customer profile
        const profileResult = profileResponse.data
        const profile =
          profileResult.user ||
          profileResult.data?.user ||
          profileResult.data ||
          profileResult

        if (profile?.name) {
          setUserName(profile.name)
        }

        // Get customer bookings
        const bookingResult = bookingsResponse.data

        const bookingList = Array.isArray(bookingResult)
          ? bookingResult
          : Array.isArray(bookingResult.data)
            ? bookingResult.data
            : Array.isArray(bookingResult.bookings)
              ? bookingResult.bookings
              : []

        setBookings(bookingList)
      } catch (err) {
        console.error('Dashboard data error:', err)

        setError(
          err.response?.data?.message ||
            'Unable to load dashboard information.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const now = new Date()

  const upcomingBookings = bookings.filter((booking) => {
    return (
      booking.bookingStatus === 'confirmed' &&
      new Date(booking.startTime) > now
    )
  })

  const completedBookings = bookings.filter(
    (booking) => booking.bookingStatus === 'completed'
  )

  const totalSpent = bookings
    .filter((booking) => booking.paymentStatus === 'paid')
    .reduce(
      (total, booking) => total + Number(booking.totalAmount || 0),
      0
    )

  const statistics = [
    {
      title: 'Total Bookings',
      value: bookings.length,
      icon: CalendarCheck,
      description: 'All your reservations',
    },
    {
      title: 'Upcoming Bookings',
      value: upcomingBookings.length,
      icon: Clock,
      description: 'Your scheduled parking',
    },
    {
      title: 'Completed Bookings',
      value: completedBookings.length,
      icon: CheckCircle2,
      description: 'Successfully completed',
    },
    {
      title: 'Total Spent',
      value: `₹${totalSpent.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      description: 'Total successful payments',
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

  const recentBookings = [...bookings]
    .sort((a, b) => {
      return (
        new Date(b.createdAt || b.startTime) -
        new Date(a.createdAt || a.startTime)
      )
    })
    .slice(0, 3)

  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusStyle = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400'
      case 'completed':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'
      case 'cancelled':
        return 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400'
      default:
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400'
    }
  }

  return (
    <div className="min-h-screen px-5 py-8 text-slate-900 transition-colors duration-300 dark:text-white sm:px-8 lg:px-10">

      {/* Welcome Section */}
      {loading ? (
        <section className="mb-9 animate-pulse">
          <div className="mb-3 h-4 w-40 rounded bg-slate-200 dark:bg-[#102b40]" />
          <div className="h-10 w-72 max-w-full rounded-lg bg-slate-200 dark:bg-[#102b40]" />
          <div className="mt-4 h-4 w-96 max-w-full rounded bg-slate-200 dark:bg-[#102b40]" />
          <div className="mt-8 h-72 rounded-3xl bg-slate-200 dark:bg-[#102b40]" />
        </section>
      ) : (
        <DashboardWelcome
          userName={userName || 'Customer'}
          onFindParking={() => navigate('/find-parking')}
        />
      )}

      {/* Statistics Section */}
      <section className="mb-9">
        <h3 className="mb-4 text-lg font-bold">
          Your Parking Overview
        </h3>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-[#102b40]"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
        )}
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

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Loading your bookings...
          </p>
        ) : error ? (
          <p className="py-8 text-center text-sm text-red-500">
            {error}
          </p>
        ) : recentBookings.length === 0 ? (
          <BookingEmptyState
            onFindParking={() => navigate('/find-parking')}
          />
        ) : (
          <div className="space-y-4">
            {recentBookings.map((booking) => (
              <div
                key={booking._id || booking.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <h4 className="font-semibold">
                    {booking.location?.name || 'Parking Location'}
                  </h4>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Slot: {booking.slot?.slotNumber || booking.slot?.name || 'N/A'}
                  </p>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Vehicle: {booking.vehicleNumber || 'N/A'}
                  </p>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {formatDate(booking.startTime)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(booking.bookingStatus)}`}
                  >
                    {booking.bookingStatus || 'Pending'}
                  </span>

                  <span className="font-bold">
                    ₹{Number(booking.totalAmount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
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

    </div>
  )
}

export default Dashboard
