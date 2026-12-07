
import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    razorpayOrderId: {
      type: String,
      unique: true,
      sparse: true,
    },
    razorpayPaymentId: {
      type: String,
      unique: true,
      sparse: true,
    },
    razorpaySignature: {
      type: String,
    },
    status: {
      type: String,
      enum: [
        'created',
        'pending',
        'successful',
        'failed',
        'refund_pending',
        'refunded',
        'refund_failed',
      ],
      default: 'created',
    },

    // Refund information
    refundId: {
      type: String,
    },
    refundAmount: {
      type: Number,
      min: 0,
    },
    refundStatus: {
      type: String,
      enum: ['not_requested', 'pending', 'processed', 'failed'],
      default: 'not_requested',
    },
    refundReceipt: {
      type: String,
    },
    refundedAt: {
      type: Date,
    },
  },
  { timestamps: true }
)

const Payment = mongoose.model('Payment', paymentSchema)

export default Payment
