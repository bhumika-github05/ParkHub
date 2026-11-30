
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
  Clock,
  CarFront,
} from 'lucide-react'

import api from '../services/api'
import { useTheme } from '../context/ThemeContext'

import ParkingSearchBar from '../components/ParkingSearchBar'
import ParkingResults from '../components/ParkingResults'
import ParkingSlotList from '../components/ParkingSlotList'

function FindParking() {
  const { theme, toggleTheme } = useTheme()

  // City search states
  const [city, setCity] = useState('')
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  // Parking slot states
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [slots, setSlots] = useState([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [slotsError, setSlotsError] = useState('')
  const [selectedSlot, setSelectedSlot] = useState(null)

  // Search parking facilities by city
  const handleSearch = async () => {
    if (!city.trim()) return

    setLoading(true)
    setError('')
    setLocations([])
    setSelectedLocation(null)
    setSlots([])
    setSelectedSlot(null)
    setSlotsError('')
    setSearched(true)

    try {
      const response = await api.get('/parking-locations/search', {
        params: {
          city: city.trim(),
        },
      })

      setLocations(response.data.data || [])
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to search parking facilities. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Fetch slots for the selected parking facility
  const handleViewSlots = async (location) => {
    setSelectedLocation(location)
    setSlots([])
    setSelectedSlot(null)
    setSlotsError('')
    setSlotsLoading(true)

    try {
      const response = await api.get(
        `/parking-slots/location/${location._id}`
      )

      setSlots(response.data.data || [])
    } catch (error) {
      setSlotsError(
        error.response?.data?.message ||
        'Unable to retrieve parking slots. Please try again.'
      )
    } finally {
      setSlotsLoading(false)
    }
  }

  // Select a parking slot
  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#061827] dark:text-white">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B2235]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-cyan-500 dark:text-slate-300"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <button
            onClick={toggleTheme}
            className="rounded-full border border-slate-200 p-2 text-cyan-500 transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-5 py-12">

        {/* Page Heading */}
        <div className="mb-9">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-cyan-600 dark:text-cyan-400">
            <MapPin size={17} />
            PARKHUB LOCATION SEARCH
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Find Your Perfect Parking Spot
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Enter your destination city to discover registered parking
            facilities and choose a convenient place for your vehicle.
          </p>
        </div>

        {/* City Search */}
        <div className="mb-10">
          <ParkingSearchBar
            city={city}
            setCity={setCity}
            onSearch={handleSearch}
            loading={loading}
          />
        </div>

        {/* City Search Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Parking Facilities */}
        {searched ? (
          <ParkingResults
            locations={locations}
            loading={loading}
            onViewSlots={handleViewSlots}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-700">
            <MapPin className="mx-auto mb-4 text-cyan-500" size={42} />

            <h2 className="text-lg font-bold">
              Where do you want to park?
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Enter a city above to find registered parking facilities.
            </p>
          </div>
        )}

        {/* Selected Facility and Parking Slots */}
        {selectedLocation && (
          <section className="mt-12 border-t border-slate-200 pt-9 dark:border-slate-700">

            {/* Facility Details */}
            <div className="mb-7 rounded-2xl border border-cyan-300 bg-cyan-50 p-5 dark:border-cyan-500/30 dark:bg-cyan-500/10">

              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-1 shrink-0 text-cyan-600 dark:text-cyan-400"
                  size={22}
                />

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                    Selected Parking Facility
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    {selectedLocation.name}
                  </h2>

                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {selectedLocation.address}, {selectedLocation.city}
                  </p>
                </div>
              </div>
            </div>

            {/* Slots Loading */}
            {slotsLoading && (
              <div className="flex flex-col items-center justify-center py-12">
                <LoaderCircle
                  className="mb-3 animate-spin text-cyan-500"
                  size={36}
                />

                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Loading parking slots...
                </p>
              </div>
            )}

            {/* Slots Error */}
            {slotsError && (
              <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                <AlertCircle size={20} />
                {slotsError}
              </div>
            )}

            {/* Slot List */}
            {!slotsLoading && !slotsError && (
              <ParkingSlotList
                slots={slots}
                selectedSlot={selectedSlot}
                onSelectSlot={handleSelectSlot}
              />
            )}

            {/* Selected Slot Details */}
            {selectedSlot && (
              <div className="mt-8 rounded-2xl border border-cyan-300 bg-white p-6 shadow-sm dark:border-cyan-500/30 dark:bg-[#102B40]">

                <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400">
                  <CheckCircle2 size={21} />

                  <h3 className="font-bold">
                    Parking Slot Selected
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

                    <p className="mt-1 flex items-center gap-2 font-bold capitalize">
                      <CarFront size={18} />
                      {selectedSlot.slotType}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Price Per Hour
                    </p>

                    <p className="mt-1 flex items-center gap-2 font-bold">
                      <Clock size={18} />
                      ₹{selectedSlot.pricePerHour}
                    </p>
                  </div>

                </div>

                <p className="mt-5 rounded-xl bg-slate-100 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Your slot selection is temporary. It has not been booked
                  or reserved yet.
                </p>

              </div>
            )}

          </section>
        )}

      </main>
    </div>
  )
}

export default FindParking
