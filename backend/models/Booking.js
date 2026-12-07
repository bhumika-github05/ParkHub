
import mongoose from 'mongoose'

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingLocation',
      required: true,
    },
    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingSlot',
      required: true,
    },
    vehicleType: {
      type: String,
      enum: ['car', 'bike', 'suv'],
      required: true,
    },
    vehicleNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: [
        'pending',
        'paid',
        'failed',
        'refund_pending',
        'refunded',
      ],
      default: 'pending',
    },
    paymentId: {
      type: String,
    },
    bookingStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },

    // Cancellation information
    cancelledAt: {
      type: Date,
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    // Parking session information
    checkedInAt: {
      type: Date,
    },
    checkedOutAt: {
      type: Date,
    },
  },
  { timestamps: true }
)

bookingSchema.index({ slot: 1, startTime: 1, endTime: 1 })

const Booking = mongoose.model('Booking', bookingSchema)

export default Booking
