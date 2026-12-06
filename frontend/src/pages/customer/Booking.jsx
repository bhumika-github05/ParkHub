
import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CarFront,
  Clock,
  MapPin,
  AlertCircle,
  LoaderCircle,
  TicketCheck,
} from 'lucide-react'

import { useTheme } from '../../context/ThemeContext'
import {
  checkAvailability,
  createBooking,
} from '../../services/bookingService'

// Convert a date into the format required by datetime-local
const getLocalDateTime = (date) => {
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function Booking() {
  const navigate = useNavigate()
  const routeLocation = useLocation()
  const { theme, toggleTheme } = useTheme()

  // Receive the selected parking facility and slot
  const { location, slot } = routeLocation.state || {}

  const [vehicleType, setVehicleType] = useState(
    slot?.slotType || 'car'
  )
  const [vehicleNumber, setVehicleNumber] = useState('')

  const [startTime, setStartTime] = useState(() => {
    const date = new Date()
    date.setHours(date.getHours() + 1, 0, 0, 0)
    return getLocalDateTime(date)
  })

  const [endTime, setEndTime] = useState(() => {
    const date = new Date()
    date.setHours(date.getHours() + 2, 0, 0, 0)
    return getLocalDateTime(date)
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Calculate estimated parking amount
  const calculateAmount = () => {
    if (!startTime || !endTime || !slot) return 0

    const start = new Date(startTime)
    const end = new Date(endTime)

    const hours = Math.ceil(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60)
    )

    return Math.max(0, hours) * slot.pricePerHour
  }

  const totalAmount = calculateAmount()

  // Create booking after checking slot availability
  const handleBooking = async (event) => {
    event.preventDefault()
    setError('')

    if (!location || !slot) {
      setError('Parking details are missing. Please select a parking slot again.')
      return
    }

    if (!vehicleNumber.trim()) {
      setError('Please enter your vehicle registration number.')
      return
    }

    const start = new Date(startTime)
    const end = new Date(endTime)

    if (start <= new Date()) {
      setError('Booking start time must be in the future.')
      return
    }

    if (end <= start) {
      setError('End time must be later than start time.')
      return
    }

    if (vehicleType !== slot.slotType) {
      setError(`This slot is reserved for ${slot.slotType.toUpperCase()} vehicles.`)
      return
    }

    setLoading(true)

    try {
      // Step 1: Check whether the selected slot is available
      const availabilityResponse = await checkAvailability({
        locationId: location._id,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      })

      const availableSlots =
        availabilityResponse.availableSlots ||
        availabilityResponse.data?.availableSlots ||
        []

      const selectedSlot = availableSlots.find(
        (availableSlot) => availableSlot._id === slot._id
      )

      if (!selectedSlot || selectedSlot.isAvailable !== true) {
        throw new Error(
          'Sorry, this parking slot is not available for the selected time.'
        )
      }

      // Step 2: Create the booking
      const bookingResponse = await createBooking({
        locationId: location._id,
        slotId: slot._id,
        vehicleType,
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      })

      const booking =
        bookingResponse.booking ||
        bookingResponse.data?.booking ||
        bookingResponse.data ||
        bookingResponse

      if (!booking._id) {
        throw new Error('Booking was created, but its details could not be retrieved.')
      }

      // Step 3: Move to the payment page
      navigate('/payment', {
        state: {
          booking,
          location,
          slot,
        },
      })
    } catch (bookingError) {
      setError(
        bookingError.response?.data?.message ||
        bookingError.message ||
        'Unable to create your booking. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Handle missing selected parking details
  if (!location || !slot) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 dark:bg-[#061827]">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg dark:bg-[#0B2235]">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={40} />

          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Parking selection not found
          </h2>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Please select a parking facility and slot before proceeding.
          </p>

          <button
            onClick={() => navigate('/find-parking')}
            className="mt-6 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-white hover:bg-cyan-600"
          >
            Find Parking
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#061827] dark:text-white">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B2235]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">

          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-cyan-500 dark:text-slate-300"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <button
            onClick={toggleTheme}
            className="rounded-full border border-slate-200 p-2 text-cyan-500 dark:border-slate-700"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">

        {/* Heading */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-bold text-cyan-600 dark:text-cyan-400">
            PARKHUB BOOKING
          </p>

          <h1 className="text-3xl font-extrabold">
            Complete Your Booking
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Enter your vehicle information and choose your parking duration.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">

          {/* Booking Form */}
          <form
            onSubmit={handleBooking}
            className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0B2235] lg:col-span-2"
          >

            <div>
              <h2 className="mb-5 flex items-center gap-2 text-lg font-bold">
                <CarFront className="text-cyan-500" size={21} />
                Vehicle Information
              </h2>

              <label className="mb-2 block text-sm font-semibold">
                Vehicle Type
              </label>

              <select
                value={vehicleType}
                onChange={(event) => setVehicleType(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-[#061827]"
              >
                <option value="car">Car</option>
                <option value="bike">Bike</option>
                <option value="suv">SUV</option>
              </select>

              <label className="mb-2 mt-5 block text-sm font-semibold">
                Vehicle Registration Number
              </label>

              <input
                type="text"
                value={vehicleNumber}
                onChange={(event) => setVehicleNumber(event.target.value.toUpperCase())}
                placeholder="e.g. PB10AB1234"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 uppercase outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-[#061827]"
              />
            </div>

            <div className="border-t border-slate-200 pt-6 dark:border-slate-700">
              <h2 className="mb-5 flex items-center gap-2 text-lg font-bold">
                <CalendarDays className="text-cyan-500" size={21} />
                Parking Duration
              </h2>

              <label className="mb-2 block text-sm font-semibold">
                Start Date and Time
              </label>

              <input
                type="datetime-local"
                value={startTime}
                min={getLocalDateTime(new Date())}
                onChange={(event) => setStartTime(event.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-[#061827]"
              />

              <label className="mb-2 mt-5 block text-sm font-semibold">
                End Date and Time
              </label>

              <input
                type="datetime-local"
                value={endTime}
                min={startTime}
                onChange={(event) => setEndTime(event.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-[#061827]"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || totalAmount <= 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-4 font-bold text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={20} className="animate-spin" />
                  Checking Availability...
                </>
              ) : (
                <>
                  <TicketCheck size={20} />
                  Confirm Booking and Continue
                </>
              )}
            </button>

          </form>

          {/* Booking Summary */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0B2235]">

            <h2 className="mb-5 text-lg font-bold">
              Booking Summary
            </h2>

            <div className="mb-5 rounded-xl bg-slate-50 p-4 dark:bg-[#061827]">
              <div className="mb-3 flex items-center gap-2 text-cyan-500">
                <MapPin size={19} />
                <span className="text-sm font-semibold">Parking Facility</span>
              </div>

              <h3 className="font-bold">{location.name}</h3>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {location.address}
              </p>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {location.city}, {location.state}
              </p>
            </div>

            <div className="space-y-4 text-sm">

              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Selected Slot
                </span>
                <span className="font-bold">
                  {slot.slotNumber}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Vehicle Type
                </span>
                <span className="font-semibold capitalize">
                  {vehicleType}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Price per Hour
                </span>
                <span className="font-semibold">
                  ₹{slot.pricePerHour}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Clock size={16} />
                  Duration
                </span>
                <span className="font-semibold">
                  {startTime && endTime && new Date(endTime) > new Date(startTime)
                    ? `${Math.ceil((new Date(endTime) - new Date(startTime)) / 3600000)} hours`
                    : '—'}
                </span>
              </div>

              <div className="border-t border-slate-200 pt-4 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Estimated Total</span>
                  <span className="text-2xl font-extrabold text-cyan-500">
                    ₹{totalAmount}
                  </span>
                </div>

                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Amount is calculated by rounding the parking duration up to the next full hour.
                </p>
              </div>

            </div>
          </aside>

        </div>
      </main>
    </div>
  )
}

export default Booking
