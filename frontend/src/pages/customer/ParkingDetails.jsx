
import { useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'

import {
  ArrowLeft,
  MapPin,
  CarFront,
  Clock,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
  Wifi,
  ShieldCheck,
  ParkingCircle,
} from 'lucide-react'

import api from '../../services/api'
import ParkingSlotList from '../../components/ParkingSlotList'

function ParkingDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const routeLocation = useLocation()

  const [location, setLocation] = useState(
    routeLocation.state?.location || null
  )
  const [slots, setSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch parking facility and its registered slots
  useEffect(() => {
    const fetchParkingDetails = async () => {
      setLoading(true)
      setError('')

      try {
        let locationData = routeLocation.state?.location

        if (!locationData || locationData._id !== id) {
          const locationResponse = await api.get(
            `/parking-locations/${id}`
          )

          locationData = locationResponse.data.data
        }

        if (!locationData) {
          throw new Error(
            'Parking facility details could not be found.'
          )
        }

        setLocation(locationData)

        const slotsResponse = await api.get(
          `/parking-slots/location/${id}`
        )

        setSlots(slotsResponse.data.data || [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Unable to load parking details.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchParkingDetails()
  }, [id, routeLocation.state])

  // Continue to the separate booking page
  const handleContinue = () => {
    if (!selectedSlot) return

    navigate('/booking', {
      state: {
        location,
        slot: selectedSlot,
      },
    })
  }

  // Loading State
  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-5">

        <LoaderCircle
          className="mb-4 animate-spin text-cyan-500"
          size={40}
        />

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Loading parking details...
        </p>

      </div>
    )
  }

  // Error State
  if (error || !location) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-5">

        <AlertCircle
          className="mb-4 text-red-500"
          size={40}
        />

        <p className="mb-5 text-center text-red-600 dark:text-red-300">
          {error || 'Parking facility not found.'}
        </p>

        <button
          onClick={() => navigate('/find-parking')}
          className="rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-white transition hover:bg-cyan-600"
        >
          Back to Parking Search
        </button>

      </div>
    )
  }

  const amenities = location.amenities || []

  return (
    <div className="min-h-screen px-5 py-8 text-slate-900 dark:text-white sm:px-8 lg:px-10">

      <div className="mx-auto max-w-7xl">

        {/* Back to Search */}
        <button
          onClick={() => navigate('/find-parking')}
          className="mb-7 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-cyan-500 dark:text-slate-400"
        >
          <ArrowLeft size={18} />
          Back to Search
        </button>

        {/* Facility Heading */}
        <div className="mb-8">

          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-cyan-600 dark:text-cyan-400">
            <ParkingCircle size={18} />
            PARKING FACILITY DETAILS
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {location.name}
          </h1>

          <p className="mt-3 flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400">
            <MapPin size={18} className="shrink-0" />
            {location.address}, {location.city}, {location.state}
          </p>

          {location.description && (
            <p className="mt-5 max-w-3xl leading-7 text-slate-600 dark:text-slate-300">
              {location.description}
            </p>
          )}

        </div>

        {/* Facility Information */}
        <section className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#102B40]">

            <MapPin className="mb-3 text-cyan-500" size={25} />

            <h3 className="font-bold">
              Location
            </h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {location.city}, {location.state}
            </p>

          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#102B40]">

            <CarFront className="mb-3 text-cyan-500" size={25} />

            <h3 className="font-bold">
              Parking Slots
            </h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {slots.length} registered slots
            </p>

          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#102B40]">

            <ShieldCheck className="mb-3 text-cyan-500" size={25} />

            <h3 className="font-bold">
              Facility Status
            </h3>

            <p className={`mt-2 text-sm ${
              location.isActive
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-500'
            }`}>
              {location.isActive ? 'Active' : 'Inactive'}
            </p>

          </div>

        </section>

        {/* Amenities */}
        <section className="mb-10">

          <h2 className="mb-5 text-xl font-bold">
            Available Amenities
          </h2>

          {amenities.length > 0 ? (
            <div className="flex flex-wrap gap-3">

              {amenities.map((amenity, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm dark:border-slate-800 dark:bg-[#102B40]"
                >
                  <Wifi size={17} className="text-cyan-500" />
                  {amenity}
                </div>
              ))}

            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No amenities have been listed for this facility.
            </p>
          )}

        </section>

        {/* Parking Slots */}
        <section className="border-t border-slate-200 pt-9 dark:border-slate-700">

          <div className="mb-6">

            <h2 className="text-2xl font-bold">
              Choose Your Parking Slot
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Select a slot to continue with your booking.
            </p>

          </div>

          {slots.length > 0 ? (
            <ParkingSlotList
              slots={slots}
              selectedSlot={selectedSlot}
              onSelectSlot={setSelectedSlot}
            />
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center dark:border-slate-700">

              <CarFront
                className="mx-auto mb-3 text-slate-400"
                size={35}
              />

              <p className="text-sm text-slate-500 dark:text-slate-400">
                No parking slots are registered at this facility.
              </p>

            </div>
          )}

        </section>

        {/* Selected Slot Summary */}
        {selectedSlot && (
          <section className="mt-8 rounded-2xl border border-cyan-300 bg-white p-6 shadow-sm dark:border-cyan-500/30 dark:bg-[#102B40]">

            <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400">

              <CheckCircle2 size={21} />

              <h3 className="font-bold">
                Selected Slot
              </h3>

            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">

              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Slot Number
                </p>

                <p className="mt-1 font-bold">
                  {selectedSlot.slotNumber}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Vehicle Type
                </p>

                <p className="mt-1 font-bold capitalize">
                  {selectedSlot.slotType}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Price Per Hour
                </p>

                <p className="mt-1 flex items-center gap-2 font-bold">
                  <Clock size={17} />
                  ₹{selectedSlot.pricePerHour}
                </p>
              </div>

            </div>

            <button
              onClick={handleContinue}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-3.5 font-bold text-white transition hover:bg-cyan-600"
            >
              Continue to Booking
              <ArrowLeft className="rotate-180" size={18} />
            </button>

          </section>
        )}

      </div>
    </div>
  )
}

export default ParkingDetails
