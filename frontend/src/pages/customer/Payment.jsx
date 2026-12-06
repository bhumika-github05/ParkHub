
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  CarFront,
  Clock,
  CreditCard,
  AlertCircle,
} from 'lucide-react'

import PaymentButton from '../../components/PaymentButton'

function Payment() {
  const navigate = useNavigate()
  const routeLocation = useLocation()

  const { booking, location, slot } = routeLocation.state || {}

  if (!booking || !location || !slot) {
    return (
      <div className="px-5 py-16 text-center">
        <AlertCircle className="mx-auto mb-4 text-red-500" size={40} />

        <h2 className="text-xl font-bold">
          Booking details not found
        </h2>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Please create a booking before proceeding to payment.
        </p>

        <button
          onClick={() => navigate('/find-parking')}
          className="mt-6 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-white hover:bg-cyan-600"
        >
          Find Parking
        </button>
      </div>
    )
  }

  const handlePaymentSuccess = () => {
    navigate('/my-bookings')
  }

  return (
    <div className="px-5 py-8 text-slate-900 dark:text-white sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-6xl">

        <button
          type="button"
          onClick={() => navigate('/booking', {
            state: { location, slot },
          })}
          className="mb-7 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-cyan-500 dark:text-slate-400"
        >
          <ArrowLeft size={18} />
          Back to Booking
        </button>

        <div className="mb-8">
          <p className="mb-3 text-sm font-semibold text-cyan-500">
            SECURE CHECKOUT
          </p>

          <h1 className="text-3xl font-extrabold sm:text-4xl">
            Complete Your Payment
          </h1>

          <p className="mt-3 text-slate-500 dark:text-slate-400">
            Review your reservation details before proceeding.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-5">

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#102B40] lg:col-span-3">

            <h2 className="mb-6 text-xl font-bold">
              Reservation Details
            </h2>

            <div className="mb-6 flex items-start gap-3">
              <MapPin className="mt-1 shrink-0 text-cyan-500" />

              <div>
                <p className="font-semibold">{location.name}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {location.address}, {location.city}
                </p>
              </div>
            </div>

            <div className="mb-6 flex items-center gap-3">
              <CarFront className="text-cyan-500" />

              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Parking Slot
                </p>
                <p className="font-semibold">{slot.slotNumber}</p>
              </div>
            </div>

            <div className="mb-6 flex items-center gap-3">
              <Clock className="text-cyan-500" />

              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Vehicle Number
                </p>
                <p className="font-semibold">
                  {booking.vehicleNumber}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Booking Reference
              </p>

              <p className="mt-1 break-all text-sm font-semibold">
                {booking._id}
              </p>
            </div>

          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#102B40] lg:col-span-2">

            <h2 className="mb-5 text-xl font-bold">
              Payment Summary
            </h2>

            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Booking Amount
              </span>

              <span className="text-2xl font-extrabold text-cyan-500">
                ₹{booking.totalAmount}
              </span>
            </div>

            <div className="mb-5 border-t border-slate-200 pt-5 dark:border-slate-700">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <CreditCard size={18} className="text-cyan-500" />
                Payment Method
              </div>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Razorpay Secure Checkout
              </p>
            </div>

            <PaymentButton
              bookingId={booking._id}
              onPaymentSuccess={handlePaymentSuccess}
            />

            <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
              You are using Razorpay Test Mode for this project.
            </p>

          </aside>

        </div>
      </div>
    </div>
  )
}

export default Payment
