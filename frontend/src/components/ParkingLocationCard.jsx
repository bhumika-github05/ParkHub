
import { MapPin, Clock, CarFront, Bike, ArrowRight } from 'lucide-react'

function ParkingLocationCard({ location, onViewSlots }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-700 dark:bg-[#102B40]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {location.name}
          </h3>

          <div className="mt-2 flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400">
            <MapPin size={17} className="mt-0.5 shrink-0 text-cyan-500" />
            <span>{location.address}, {location.city}</span>
          </div>
        </div>

        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-300">
          Active
        </span>
      </div>

      <p className="mb-4 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
        {location.description || 'Convenient parking facility for your vehicle.'}
      </p>

      <div className="mb-5 flex flex-wrap gap-2">
        {(location.amenities || []).map((amenity, index) => (
          <span
            key={`${amenity}-${index}`}
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          >
            {amenity}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-700">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Vehicle parking
          </p>
          <div className="mt-1 flex items-center gap-3 text-slate-700 dark:text-slate-200">
            <CarFront size={18} />
            <Bike size={18} />
            <Clock size={16} className="text-cyan-500" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onViewSlots(location)}
          className="flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-600"
        >
          View Slots
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}

export default ParkingLocationCard
