
import ParkingLocationCard from './ParkingLocationCard'
import { SearchX, LoaderCircle } from 'lucide-react'

function ParkingResults({ locations, loading, onViewSlots }) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <LoaderCircle className="mb-3 animate-spin text-cyan-500" size={36} />
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Finding parking facilities...
        </p>
      </div>
    )
  }

  if (!locations || locations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-700">
        <SearchX size={42} className="mb-3 text-slate-400" />

        <h3 className="text-lg font-bold text-slate-800 dark:text-white">
          No parking facilities found
        </h3>

        <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Try searching another city or check the spelling of your destination.
        </p>
      </div>
    )
  }

  return (
    <section>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Available Parking Facilities
        </h2>

        <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm font-semibold text-cyan-600 dark:text-cyan-300">
          {locations.length} Found
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {locations.map((location) => (
          <ParkingLocationCard
            key={location._id}
            location={location}
            onViewSlots={onViewSlots}
          />
        ))}
      </div>
    </section>
  )
}

export default ParkingResults
