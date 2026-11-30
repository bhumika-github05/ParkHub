
import { CalendarCheck, Search, ArrowRight } from 'lucide-react'

function BookingEmptyState({ onFindParking }) {
  return (
    <div className="py-10 text-center">

      {/* Illustration Icon */}
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-500">
        <CalendarCheck size={30} />
      </div>

      {/* Message */}
      <h4 className="font-bold text-slate-900 dark:text-white">
        No bookings yet
      </h4>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
        Your parking reservations will appear here once you make your first booking.
        Find a convenient parking spot and reserve it in advance.
      </p>

      {/* Action Button */}
      <button
        type="button"
        onClick={onFindParking}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
      >
        <Search size={17} />
        Explore Parking
        <ArrowRight size={17} />
      </button>

    </div>
  )
}

export default BookingEmptyState
