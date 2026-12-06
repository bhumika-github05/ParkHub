
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CarFront,
  Clock,
  MapPin,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'

import {
  checkAvailability,
  createBooking,
} from '../../services/bookingService'

function Booking() {
  const navigate = useNavigate()
  const routeLocation = useLocation()

  const location = routeLocation.state?.location
  const slot = routeLocation.state?.slot

  const [vehicleType, setVehicleType] = useState(slot?.slotType || 'car')
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  if (!location || !slot) {
    return (
      <div className="px-5 py-16 text-center">
        <AlertCircle className="mx-auto mb-4 text-red-500" size={40} />

        <h2 className="text-xl font-bold">
          No parking slot selected
        </h2>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Please select a parking facility and slot before booking.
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

  const handleBooking = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!vehicleNumber.trim()) {
      setError('Please enter your vehicle registration number.')
      return
    }

    if (!startTime || !endTime) {
      setError('Please select both parking start and end times.')
      return
    }

    const start = new Date(startTime)
    const end = new Date(endTime)

    if (start <= new Date()) {
      setError('Parking start time must be in the future.')
      return
    }

    if (end <= start) {
      setError('End time must be later than start time.')
      return
    }

    if (vehicleType !== slot.slotType) {
      setError(`This slot is registered for ${slot.slotType} vehicles.`)
      return
    }

    setLoading(true)

    try {
      // Step 1: Check parking slot availability
      const availabilityResponse = await checkAvailability({
        locationId: location._id,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      })

      const availableSlots = Array.isArray(availabilityResponse.data)
        ? availabilityResponse.data
        : Array.isArray(availabilityResponse.data?.data)
          ? availabilityResponse.data.data
          : Array.isArray(availabilityResponse.availableSlots)
            ? availabilityResponse.availableSlots
            : []

      const selectedSlotAvailability = availableSlots.find(
        (availableSlot) => availableSlot._id === slot._id
      )

      if (
        !selectedSlotAvailability ||
        selectedSlotAvailability.isAvailable !== true
      ) {
        setError(
          'Sorry, this parking slot is not available for the selected time.'
        )
        return
      }

      // Step 2: Create booking
      const bookingResponse = await createBooking({
        locationId: location._id,
        slotId: slot._id,
        vehicleType,
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      })

      const bookingData =
        bookingResponse.data?.data ||
        bookingResponse.data ||
        bookingResponse

      const booking = bookingData.booking || bookingData

      if (!booking._id) {
        throw new Error(
          'Booking was created, but its details could not be retrieved.'
        )
      }

      setSuccess('Your parking booking has been created successfully.')

      // Step 3: Navigate to payment
      navigate('/payment', {
        state: {
          booking,
          location,
          slot,
        },
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to create your booking. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full px-5 py-8 text-slate-900 dark:text-white sm:px-8 lg:px-10">

      {/* Removed mx-auto and max-w-5xl to align with the shared page layout */}

      <button
        type="button"
        onClick={() =>
          navigate(`/parking-details/${location._id}`, {
            state: { location },
          })
        }
        className="mb-7 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-cyan-500 dark:text-slate-400"
      >
        <ArrowLeft size={18} />
        Back to Parking Details
      </button>

      <div className="mb-8">
        <p className="mb-3 text-sm font-semibold text-cyan-500">
          PARKHUB RESERVATION
        </p>

        <h1 className="text-3xl font-extrabold sm:text-4xl">
          Complete Your Booking
        </h1>

        <p className="mt-3 text-slate-500 dark:text-slate-400">
          Enter your vehicle details and choose your parking duration.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <AlertCircle size={19} className="shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      <div className="grid w-full grid-cols-1 gap-7 lg:grid-cols-5">

        {/* Booking Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#102B40] lg:col-span-3">

          <h2 className="mb-6 text-xl font-bold">
            Booking Information
          </h2>

          <form onSubmit={handleBooking} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Vehicle Type
              </label>

              <select
                value={vehicleType}
                onChange={(event) => setVehicleType(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-3 text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:text-white"
              >
                <option value="car" className="bg-white text-slate-900 dark:bg-[#102B40] dark:text-white">
                  Car
                </option>

                <option value="bike" className="bg-white text-slate-900 dark:bg-[#102B40] dark:text-white">
                  Bike
                </option>

                <option value="suv" className="bg-white text-slate-900 dark:bg-[#102B40] dark:text-white">
                  SUV
                </option>
              </select>

              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                This slot supports {slot.slotType} vehicles.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Vehicle Registration Number
              </label>

              <input
                type="text"
                value={vehicleNumber}
                onChange={(event) => setVehicleNumber(event.target.value)}
                placeholder="e.g. HP 37 A 1234"
                required
                className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-3 uppercase outline-none focus:border-cyan-500 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <CalendarDays size={17} className="text-cyan-500" />
                Parking Start Time
              </label>

              <input
                type="datetime-local"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                min={new Date(
                  Date.now() - new Date().getTimezoneOffset() * 60000
                ).toISOString().slice(0, 16)}
                required
                className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-3 text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <Clock size={17} className="text-cyan-500" />
                Parking End Time
              </label>

              <input
                type="datetime-local"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                min={startTime || undefined}
                required
                className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-3 text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-3.5 font-bold text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Checking and creating booking...
                </>
              ) : (
                'Check Availability & Book'
              )}
            </button>

          </form>
        </section>

        {/* Booking Summary */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#102B40] lg:col-span-2">

          <h2 className="mb-6 text-xl font-bold">
            Booking Summary
          </h2>

          <div className="mb-5 flex items-start gap-3">
            <MapPin className="mt-1 shrink-0 text-cyan-500" size={20} />

            <div>
              <p className="font-semibold">
                {location.name}
              </p>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {location.address}, {location.city}
              </p>
            </div>
          </div>

          <div className="mb-5 flex items-center gap-3">
            <CarFront className="text-cyan-500" size={20} />

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Selected Slot
              </p>

              <p className="font-semibold">
                {slot.slotNumber}
              </p>
            </div>
          </div>

          <div className="mb-5 flex items-center gap-3">
            <Clock className="text-cyan-500" size={20} />

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Price Per Hour
              </p>

              <p className="font-semibold">
                ₹{slot.pricePerHour}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 dark:border-slate-700">
            <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
              The final booking amount will be calculated by the server
              according to your selected parking duration.
            </p>
          </div>

        </aside>

      </div>
    </div>
  )
}

export default Booking
