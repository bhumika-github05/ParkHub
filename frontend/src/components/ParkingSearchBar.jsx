
import { MapPin, Search } from 'lucide-react'

function ParkingSearchBar({ city, setCity, onSearch, loading }) {
  const handleSubmit = (e) => {
    e.preventDefault()

    if (!city.trim()) {
      return
    }

    onSearch()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-[#102B40] sm:flex-row"
    >
      <div className="flex flex-1 items-center gap-3 px-3">
        <MapPin className="shrink-0 text-cyan-500" size={22} />

        <div className="flex-1">
          <label
            htmlFor="parking-city"
            className="mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400"
          >
            DESTINATION
          </label>

          <input
            id="parking-city"
            type="text"
            placeholder="Enter city, e.g. Kolkata"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 dark:text-white"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !city.trim()}
        className="flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-7 py-3 font-semibold text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Search size={18} />
        {loading ? 'Searching...' : 'Find Parking'}
      </button>
    </form>
  )
}

export default ParkingSearchBar
