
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
  TicketCheck,
  Ban,
  CheckCircle,
} from 'lucide-react'

import api from '../../services/api'

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [actionType, setActionType] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const fetchBookings = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/bookings/my-bookings')
      const result = response.data

      const bookingList = Array.isArray(result)
        ? result
        : result.data || result.bookings || []

      setBookings(bookingList)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load your bookings. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const handleCancelBooking = async (booking) => {
    const isPaid = booking.paymentStatus === 'paid'

    const confirmationMessage = isPaid
      ? 'Are you sure you want to cancel this paid booking? A refund will be requested through Razorpay.'
      : 'Are you sure you want to cancel this booking?'

    if (!window.confirm(confirmationMessage)) {
      return
    }

    try {
      setCancellingId(booking._id)
      setActionMessage('')
      setActionType('')

      const response = await api.patch(
        `/bookings/${booking._id}/cancel`,
        {
          reason: 'Cancelled by customer',
        }
      )

      setActionMessage(
        response.data?.message || 'Booking cancelled successfully.'
      )
      setActionType('success')

      await fetchBookings()
    } catch (err) {
      setActionMessage(
        err.response?.data?.message ||
          'Unable to cancel this booking. Please try again.'
      )
      setActionType('error')

      // Refresh because a refund request may have failed
      // after the booking was already marked as cancelled.
      await fetchBookings()
    } finally {
      setCancellingId(null)
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
      case 'paid':
      case 'refunded':
      case 'successful':
        return 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400'

      case 'pending':
      case 'refund_pending':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400'

      case 'cancelled':
      case 'failed':
      case 'refund_failed':
        return 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400'

      case 'completed':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'

      default:
        return 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
    }
  }

  const canCancelBooking = (booking) => {
    const eligibleStatus = ['pending', 'confirmed'].includes(
      booking.bookingStatus
    )

    const futureBooking = new Date(booking.startTime) > new Date()

    return eligibleStatus && futureBooking
  }

  const getRefundMessage = (paymentStatus) => {
    switch (paymentStatus) {
      case 'refund_pending':
        return 'Your refund request is being processed by Razorpay.'

      case 'refunded':
        return 'Your refund has been processed.'

      default:
        return ''
    }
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
              My Bookings
            </h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              View and track all your parking reservations.
            </p>
          </div>

          <button
            onClick={fetchBookings}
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

        {actionMessage && (
          <div
            className={`mb-6 flex items-start gap-3 rounded-xl border p-4 ${
              actionType === 'success'
                ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-400'
                : 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400'
            }`}
          >
            {actionType === 'success' ? (
              <CheckCircle size={21} className="mt-0.5 shrink-0" />
            ) : (
              <AlertCircle size={21} className="mt-0.5 shrink-0" />
            )}

            <p className="text-sm font-semibold">
              {actionMessage}
            </p>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <LoaderCircle
              size={36}
              className="animate-spin text-cyan-500"
            />
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Loading your bookings...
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
              onClick={fetchBookings}
              className="mt-4 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-[#102B40]">
            <TicketCheck size={48} className="mx-auto text-cyan-500" />

            <h2 className="mt-5 text-xl font-bold">
              No bookings found
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Your parking reservations will appear here once you make a booking.
            </p>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <div className="space-y-5">

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#102B40]">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Total Bookings
                </p>
                <p className="mt-2 text-3xl font-extrabold text-cyan-500">
                  {bookings.length}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#102B40]">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Confirmed Bookings
                </p>
                <p className="mt-2 text-3xl font-extrabold text-green-500">
                  {bookings.filter(
                    (booking) => booking.bookingStatus === 'confirmed'
                  ).length}
                </p>
              </div>
            </div>

            {bookings.map((booking) => {
              const location = booking.location || {}
              const slot = booking.slot || {}
              const refundMessage = getRefundMessage(booking.paymentStatus)
              const isCancelling = cancellingId === booking._id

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
                      {booking.bookingStatus || 'Unknown'}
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
                          {[location.address, location.city].filter(Boolean).join(', ') || 'Address unavailable'}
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
                          {booking.vehicleNumber || 'Vehicle not available'}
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

                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Payment Status
                      </p>
                      <span
                        className={`mt-2 inline-block rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(booking.paymentStatus)}`}
                      >
                        {booking.paymentStatus?.replaceAll('_', ' ') || 'Unknown'}
                      </span>
                    </div>

                  </div>

                  {refundMessage && (
                    <div className="mt-5 rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800 dark:border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-300">
                      {refundMessage}
                    </div>
                  )}

                  {booking.bookingStatus === 'cancelled' && booking.cancellationReason && (
                    <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                      Cancellation reason: {booking.cancellationReason}
                    </p>
                  )}

                  {canCancelBooking(booking) && (
                    <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-700">
                      <button
                        onClick={() => handleCancelBooking(booking)}
                        disabled={isCancelling || cancellingId !== null}
                        className="flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isCancelling ? (
                          <>
                            <LoaderCircle size={17} className="animate-spin" />
                            Cancelling...
                          </>
                        ) : (
                          <>
                            <Ban size={17} />
                            Cancel Booking
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </article>
              )
            })}

          </div>
        )}

      </div>
    </div>
  )
}

export default MyBookings
