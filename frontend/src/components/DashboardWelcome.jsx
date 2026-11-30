
import { ArrowRight, MapPin } from 'lucide-react'

function DashboardWelcome({ userName, onFindParking }) {
  return (
    <section className="mb-8">

      {/* Welcome Message */}
      <div className="mb-7">
        <p className="mb-2 text-sm font-medium text-cyan-600 dark:text-cyan-400">
          YOUR PARKING, SIMPLIFIED
        </p>

        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Welcome{userName ? `, ${userName}` : ' to ParkHub'}!
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
          Find convenient parking, manage your reservations and enjoy a
          hassle-free parking experience.
        </p>
      </div>

      {/* Find Parking Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#07334b] to-[#087f9d] p-7 text-white shadow-xl shadow-cyan-900/10 sm:p-10">

        {/* Decorative Circle */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-cyan-300/10" />

        <div className="relative z-10 max-w-xl">

          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
            PARK SMARTER
          </span>

          <h3 className="mt-5 text-2xl font-extrabold sm:text-3xl">
            Looking for a parking spot?
          </h3>

          <p className="mt-3 text-sm leading-6 text-cyan-50/80">
            Discover parking facilities near your destination and reserve
            your spot in advance.
          </p>

          <button
            type="button"
            onClick={onFindParking}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
          >
            <MapPin size={18} />
            Find Parking
            <ArrowRight size={18} />
          </button>

        </div>
      </div>

    </section>
  )
}

export default DashboardWelcome
