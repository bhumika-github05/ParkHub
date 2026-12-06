
import { useEffect, useState } from 'react'
import {
  CalendarDays,
  MapPin,
  CarFront,
  Clock,
  IndianRupee,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  History,
} from 'lucide-react'

import api from '../../services/api'

function BookingHistory() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchHistory = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/bookings/my-bookings')
      const result = response.data

      const bookingList = Array.isArray(result)
        ? result
        : result.data || result.bookings || []

      // Show only completed and cancelled bookings
      const historyBookings = bookingList.filter((booking) =>
        ['completed', 'cancelled'].includes(
          booking.bookingStatus?.toLowerCase()
        )
      )

      setBookings(historyBookings)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load booking history. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const getStatusStyle = (status) => {
    if (status?.toLowerCase() === 'completed') {
      return 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'
    }

    return 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400'
  }

  return (
    <div className="px-5 py-8 text-slate-900 dark:text-white sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-cyan-500">
              CUSTOMER BOOKINGS
            </p>

            <h1 className="text-3xl font-extrabold">
              Booking History
            </h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              View your completed and cancelled parking reservations.
            </p>
          </div>

          <button
            onClick={fetchHistory}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition hover:border-cyan-500 hover:text-cyan-500 dark:border-slate-700"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <LoaderCircle
              size={36}
              className="animate-spin text-cyan-500"
            />
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Loading booking history...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-500/30 dark:bg-red-500/10">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
              <AlertCircle size={22} />
              <p className="font-semibold">{error}</p>
            </div>

            <button
              onClick={fetchHistory}
              className="mt-4 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-[#102B40]">
            <History size={48} className="mx-auto text-cyan-500" />

            <h2 className="mt-5 text-xl font-bold">
              No booking history yet
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Completed and cancelled reservations will appear here.
            </p>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <div className="space-y-5">

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#102B40]">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Total Past Bookings
              </p>

              <p className="mt-2 text-3xl font-extrabold text-cyan-500">
                {bookings.length}
              </p>
            </div>

            {bookings.map((booking) => {
              const location = booking.location || {}
              const slot = booking.slot || {}

              return (
                <article
                  key={booking._id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#102B40]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                        Booking Reference
                      </p>

                      <p className="mt-2 break-all text-sm font-bold">
                        {booking._id}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(booking.bookingStatus)}`}
                    >
                      {booking.bookingStatus}
                    </span>
                  </div>

                  <div className="my-5 border-t border-slate-200 dark:border-slate-700" />

                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                    <div className="flex items-start gap-3">
                      <MapPin className="mt-1 shrink-0 text-cyan-500" />
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Parking Facility
                        </p>
                        <p className="mt-1 font-semibold">
                          {location.name || 'Parking facility'}
                        </p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {[location.address, location.city]
                            .filter(Boolean)
                            .join(', ') || 'Address unavailable'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CarFront className="mt-1 shrink-0 text-cyan-500" />
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Parking Slot
                        </p>
                        <p className="mt-1 font-semibold">
                          {slot.slotNumber || 'Not available'}
                        </p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {booking.vehicleNumber || 'Vehicle unavailable'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CalendarDays className="mt-1 shrink-0 text-cyan-500" />
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Parking Start
                        </p>
                        <p className="mt-1 text-sm font-semibold">
                          {formatDate(booking.startTime)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="mt-1 shrink-0 text-cyan-500" />
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Parking End
                        </p>
                        <p className="mt-1 text-sm font-semibold">
                          {formatDate(booking.endTime)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <IndianRupee className="mt-1 shrink-0 text-cyan-500" />
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Total Amount
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-cyan-500">
                          ₹{booking.totalAmount ?? 0}
                        </p>
                      </div>
                    </div>

                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default BookingHistory
