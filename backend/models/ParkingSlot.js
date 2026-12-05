
import mongoose from 'mongoose'

const parkingSlotSchema = new mongoose.Schema(
  {
    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingLocation',
      required: true,
    },
    slotNumber: {
      type: String,
      required: true,
      trim: true,
    },
    slotType: {
      type: String,
      enum: ['car', 'bike', 'suv'],
      required: true,
    },
    pricePerHour: {
      type: Number,
      required: true,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    bookingLockVersion: {
    type: Number,
    default: 0,
},
  },
  { timestamps: true }
)

// A slot number must be unique within its parking facility
parkingSlotSchema.index(
  { location: 1, slotNumber: 1 },
  { unique: true }
)

const ParkingSlot = mongoose.model('ParkingSlot', parkingSlotSchema)

export default ParkingSlot
