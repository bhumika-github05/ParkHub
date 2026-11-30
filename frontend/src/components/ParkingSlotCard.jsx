
import { CarFront, Bike, Check } from 'lucide-react'

function ParkingSlotCard({ slot, onSelect, isSelected }) {
  const VehicleIcon = slot.slotType === 'bike' ? Bike : CarFront

  // Temporary demo data. Replace with real booking availability later.
  const demoOccupiedSlots = ['P3', 'P5']
  const isOccupied =
    slot.isAvailable === false ||
    demoOccupiedSlots.includes(slot.slotNumber)

  return (
    <button
      type="button"
      disabled={isOccupied}
      onClick={() => onSelect(slot)}
      className={`flex min-h-36 flex-col items-center justify-center rounded-2xl border p-4 transition duration-200 ${
        isOccupied
          ? 'cursor-not-allowed border-red-500/40 bg-red-500/10 text-red-500 dark:text-red-300'
          : isSelected
            ? 'border-cyan-400 bg-cyan-500/15 text-cyan-500 shadow-lg'
            : 'border-green-500/40 bg-green-500/10 text-green-600 hover:-translate-y-1 hover:border-green-400 dark:text-green-300'
      }`}
    >
      <div className="mb-2">
        {isSelected ? (
          <Check size={25} />
        ) : (
          <VehicleIcon size={25} />
        )}
      </div>

      <span className="text-lg font-bold">
        {slot.slotNumber}
      </span>

      <span className="mt-1 text-xs font-medium capitalize">
        {slot.slotType}
      </span>

      <span className="mt-2 text-sm font-bold">
        ₹{slot.pricePerHour}/hr
      </span>

      <span className="mt-1 text-xs font-semibold">
        {isOccupied
          ? 'Occupied'
          : isSelected
            ? 'Selected'
            : 'Available'}
      </span>
    </button>
  )
}

export default ParkingSlotCard
