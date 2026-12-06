
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MapPin,
  AlertCircle,
  Search,
} from 'lucide-react'

import api from '../services/api'
import ParkingSearchBar from '../components/ParkingSearchBar'
import ParkingResults from '../components/ParkingResults'

function FindParking() {
  const navigate = useNavigate()

  const [city, setCity] = useState('')
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async () => {
    if (!city.trim()) {
      setError('Please enter a city name.')
      return
    }

    setLoading(true)
    setError('')
    setLocations([])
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

  const handleViewSlots = (location) => {
    navigate(`/parking-details/${location._id}`, {
      state: { location },
    })
  }

  return (
    <div className="min-h-screen px-5 py-8 sm:px-8 lg:px-10">

      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-8">

          <div className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wide text-cyan-500">
            <MapPin size={18} />
            PARKHUB LOCATION SEARCH
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Find Your Perfect Parking Spot
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Discover convenient parking facilities near your destination.
            Search by city, compare available facilities and reserve your
            parking space in advance.
          </p>

        </div>

        {/* Search Section */}
        <section className="mb-9 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#102b40] sm:p-7">

          <div className="mb-5">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Search size={20} className="text-cyan-500" />
              Search Parking Facilities
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Enter the city where you want to park your vehicle.
            </p>
          </div>

          <ParkingSearchBar
            city={city}
            setCity={setCity}
            onSearch={handleSearch}
            loading={loading}
          />

        </section>

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Search Results */}
        {searched ? (
          <section>
            <div className="mb-5">
              <h2 className="text-xl font-bold">
                Parking Facilities
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {loading
                  ? 'Searching for parking facilities...'
                  : `Results for ${city}`}
              </p>
            </div>

            <ParkingResults
              locations={locations}
              loading={loading}
              onViewSlots={handleViewSlots}
            />
          </section>
        ) : (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white/50 px-5 py-14 text-center dark:border-slate-700 dark:bg-[#102b40]/40">

            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10">
              <MapPin size={32} className="text-cyan-500" />
            </div>

            <h2 className="text-lg font-bold">
              Where do you want to park?
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
              Search for a city to explore registered parking facilities
              and find a suitable parking space for your vehicle.
            </p>

          </section>
        )}

      </div>
    </div>
  )
}

export default FindParking
