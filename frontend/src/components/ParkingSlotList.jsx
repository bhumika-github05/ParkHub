
import ParkingSlotCard from './ParkingSlotCard'
import { CarFront, Bike } from 'lucide-react'

function ParkingSlotList({ slots, selectedSlot, onSelectSlot }) {
  if (!slots || slots.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center dark:border-slate-700">
        <CarFront className="mx-auto mb-3 text-slate-400" size={40} />
        <h3 className="text-lg font-bold">No parking slots found</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          No active slots are registered at this facility.
        </p>
      </div>
    )
  }

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Choose Your Parking Slot
        </h2>

        <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm font-semibold text-cyan-500">
          {slots.length} Slots
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#081A29]">

        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Parking Layout</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select your preferred parking space
            </p>
          </div>
          <CarFront className="text-cyan-500" size={25} />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {slots.map((slot) => (
            <ParkingSlotCard
              key={slot._id}
              slot={slot}
              isSelected={selectedSlot?._id === slot._id}
              onSelect={onSelectSlot}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-slate-200 pt-4 dark:border-slate-700">
          <div className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 rounded-full bg-green-500" />
            Active
          </div>

          <div className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 rounded-full bg-red-500" />
            Occupied
          </div>

          <div className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 rounded-full bg-cyan-500" />
            Selected
          </div>
        </div>
      </div>
    </section>
  )
}

export default ParkingSlotList
