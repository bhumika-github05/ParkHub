
import { CarFront } from 'lucide-react'

function ParkingSlot({ slot, occupied }) {
  return (
    <div
      className={`rounded-xl border p-4 text-center transition duration-200 hover:-translate-y-1 ${
        occupied
          ? 'border-red-400/30 bg-red-500/10 text-red-500 dark:text-red-300'
          : 'border-green-400/30 bg-green-500/10 text-green-600 dark:text-green-300'
      }`}
    >
      <CarFront className="mx-auto mb-2" size={25} />

      <span className="text-sm font-semibold">
        {slot}
      </span>

      <p className="mt-1 text-xs font-medium">
        {occupied ? 'Occupied' : 'Available'}
      </p>
    </div>
  )
}

export default ParkingSlot
