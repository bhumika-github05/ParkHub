
import mongoose from 'mongoose'
import Razorpay from 'razorpay'

import Booking from '../models/Booking.js'
import ParkingSlot from '../models/ParkingSlot.js'
import ParkingLocation from '../models/ParkingLocation.js'
import Payment from '../models/Payment.js'

// ==========================================
// RAZORPAY CLIENT
// ==========================================

const getRazorpayInstance = () => {
  if (
    !process.env.RAZORPAY_KEY_ID ||
    !process.env.RAZORPAY_KEY_SECRET
  ) {
    throw new Error('RAZORPAY_CREDENTIALS_MISSING')
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  })
}

// ==========================================
// 1. CHECK PARKING SLOT AVAILABILITY
// ==========================================

export const checkAvailability = async (req, res) => {
  try {
    const { locationId, startTime, endTime } = req.query

    if (!locationId || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide locationId, startTime and endTime.',
      })
    }

    if (!mongoose.isValidObjectId(locationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parking location ID.',
      })
    }

    const requestedStart = new Date(startTime)
    const requestedEnd = new Date(endTime)

    if (
      Number.isNaN(requestedStart.getTime()) ||
      Number.isNaN(requestedEnd.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid start and end dates.',
      })
    }

    if (requestedStart <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Booking start time must be in the future.',
      })
    }

    if (requestedEnd <= requestedStart) {
      return res.status(400).json({
        success: false,
        message: 'End time must be later than start time.',
      })
    }

    const location = await ParkingLocation.findOne({
      _id: locationId,
      isActive: true,
    })

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Parking facility not found or inactive.',
      })
    }

    const slots = await ParkingSlot.find({
      location: locationId,
      isActive: true,
    }).sort({ slotNumber: 1 })

    if (slots.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
        message: 'No active parking slots found.',
      })
    }

    const pendingExpiryTime = new Date(
      Date.now() - 15 * 60 * 1000
    )

    const existingBookings = await Booking.find({
      slot: { $in: slots.map((slot) => slot._id) },
      startTime: { $lt: requestedEnd },
      endTime: { $gt: requestedStart },
      $or: [
        { bookingStatus: 'confirmed' },
        {
          bookingStatus: 'pending',
          createdAt: { $gte: pendingExpiryTime },
        },
      ],
    }).select('slot')

    const occupiedSlotIds = new Set(
      existingBookings.map((booking) => booking.slot.toString())
    )

    const availableSlots = slots.map((slot) => ({
      _id: slot._id,
      slotNumber: slot.slotNumber,
      slotType: slot.slotType,
      pricePerHour: slot.pricePerHour,
      isAvailable: !occupiedSlotIds.has(slot._id.toString()),
    }))

    return res.status(200).json({
      success: true,
      location: location.name,
      requestedStart,
      requestedEnd,
      count: availableSlots.length,
      availableCount: availableSlots.filter(
        (slot) => slot.isAvailable
      ).length,
      occupiedCount: availableSlots.filter(
        (slot) => !slot.isAvailable
      ).length,
      data: availableSlots,
    })
  } catch (error) {
    console.error('Check parking availability error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to check parking availability.',
    })
  }
}

// ==========================================
// 2. CREATE PARKING BOOKING
// ==========================================

export const createBooking = async (req, res) => {
  let session

  try {
    const {
      locationId,
      slotId,
      vehicleType,
      vehicleNumber,
      startTime,
      endTime,
    } = req.body

    if (
      !locationId ||
      !slotId ||
      !vehicleType ||
      !vehicleNumber ||
      !startTime ||
      !endTime
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all booking details.',
      })
    }

    if (
      !mongoose.isValidObjectId(locationId) ||
      !mongoose.isValidObjectId(slotId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid location or parking slot ID.',
      })
    }

    if (!['car', 'bike', 'suv'].includes(vehicleType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid vehicle type.',
      })
    }

    const requestedStart = new Date(startTime)
    const requestedEnd = new Date(endTime)

    if (
      Number.isNaN(requestedStart.getTime()) ||
      Number.isNaN(requestedEnd.getTime()) ||
      requestedStart <= new Date() ||
      requestedEnd <= requestedStart
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid future booking time.',
      })
    }

    if (
      typeof vehicleNumber !== 'string' ||
      !vehicleNumber.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Vehicle number is required.',
      })
    }

    const cleanVehicleNumber = vehicleNumber.trim().toUpperCase()

    session = await mongoose.startSession()

    let createdBooking

    await session.withTransaction(async () => {
      const location = await ParkingLocation.findOne({
        _id: locationId,
        isActive: true,
      }).session(session)

      if (!location) {
        throw new Error('PARKING_LOCATION_NOT_FOUND')
      }

      const slot = await ParkingSlot.findOneAndUpdate(
        {
          _id: slotId,
          location: locationId,
          isActive: true,
          slotType: vehicleType,
        },
        {
          $inc: { bookingLockVersion: 1 },
        },
        {
          new: true,
          session,
        }
      )

      if (!slot) {
        throw new Error('PARKING_SLOT_NOT_FOUND_OR_TYPE_MISMATCH')
      }

      const pendingExpiryTime = new Date(
        Date.now() - 15 * 60 * 1000
      )

      const conflictingBooking = await Booking.findOne({
        slot: slotId,
        startTime: { $lt: requestedEnd },
        endTime: { $gt: requestedStart },
        $or: [
          { bookingStatus: 'confirmed' },
          {
            bookingStatus: 'pending',
            createdAt: { $gte: pendingExpiryTime },
          },
        ],
      }).session(session)

      if (conflictingBooking) {
        throw new Error('SLOT_ALREADY_BOOKED')
      }

      const durationInHours =
        (requestedEnd - requestedStart) / (1000 * 60 * 60)

      const totalAmount =
        Math.ceil(durationInHours) * slot.pricePerHour

      const booking = await Booking.create(
        [
          {
            customer: req.user._id,
            location: locationId,
            slot: slotId,
            vehicleType,
            vehicleNumber: cleanVehicleNumber,
            startTime: requestedStart,
            endTime: requestedEnd,
            totalAmount,
            paymentStatus: 'pending',
            bookingStatus: 'pending',
          },
        ],
        { session }
      )

      createdBooking = booking[0]
    })

    return res.status(201).json({
      success: true,
      message: 'Booking created successfully. Complete payment to confirm it.',
      data: createdBooking,
    })
  } catch (error) {
    console.error('Create booking error:', error)

    if (error.message === 'PARKING_LOCATION_NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Parking location not found or inactive.',
      })
    }

    if (error.message === 'PARKING_SLOT_NOT_FOUND_OR_TYPE_MISMATCH') {
      return res.status(404).json({
        success: false,
        message: 'Parking slot not found, inactive, or does not match vehicle type.',
      })
    }

    if (error.message === 'SLOT_ALREADY_BOOKED') {
      return res.status(409).json({
        success: false,
        message: 'This parking slot is already booked for the selected time.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create booking.',
    })
  } finally {
    if (session) {
      await session.endSession()
    }
  }
}

// ==========================================
// 3. GET LOGGED-IN CUSTOMER'S BOOKINGS
// ==========================================

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      customer: req.user._id,
    })
      .populate('location', 'name address city state')
      .populate('slot', 'slotNumber slotType pricePerHour')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    })
  } catch (error) {
    console.error('Get my bookings error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch your bookings.',
    })
  }
}

// ==========================================
// 4. GET SINGLE BOOKING DETAILS
// ==========================================

export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID.',
      })
    }

    const booking = await Booking.findOne({
      _id: id,
      customer: req.user._id,
    })
      .populate('location', 'name address city state')
      .populate('slot', 'slotNumber slotType pricePerHour')

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      })
    }

    return res.status(200).json({
      success: true,
      data: booking,
    })
  } catch (error) {
    console.error('Get booking details error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch booking details.',
    })
  }
}

// ==========================================
// 5. CANCEL CUSTOMER BOOKING AND REFUND
// ==========================================

export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params
    const { reason } = req.body || {}

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID.',
      })
    }

    const booking = await Booking.findOne({
      _id: id,
      customer: req.user._id,
    })

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      })
    }

    if (booking.bookingStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This booking has already been cancelled.',
      })
    }

    if (booking.bookingStatus === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Completed bookings cannot be cancelled.',
      })
    }

    if (booking.startTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Bookings cannot be cancelled after the scheduled start time.',
      })
    }

    const cleanReason =
      typeof reason === 'string' ? reason.trim().slice(0, 500) : ''

    // CASE 1: PENDING / UNPAID BOOKING

    if (
      booking.bookingStatus === 'pending' &&
      ['pending', 'failed'].includes(booking.paymentStatus)
    ) {
      const cancelledBooking = await Booking.findOneAndUpdate(
        {
          _id: id,
          customer: req.user._id,
          bookingStatus: 'pending',
          paymentStatus: { $in: ['pending', 'failed'] },
          startTime: { $gt: new Date() },
        },
        {
          $set: {
            bookingStatus: 'cancelled',
            cancelledAt: new Date(),
            cancellationReason: cleanReason,
          },
        },
        { new: true }
      )

      if (!cancelledBooking) {
        return res.status(409).json({
          success: false,
          message: 'Booking status changed. Please refresh and try again.',
        })
      }

      return res.status(200).json({
        success: true,
        message: 'Unpaid booking cancelled successfully.',
        data: {
          booking: cancelledBooking,
          refundStatus: 'not_required',
        },
      })
    }

    // CASE 2: PAID / CONFIRMED BOOKING

    if (
      booking.bookingStatus !== 'confirmed' ||
      booking.paymentStatus !== 'paid'
    ) {
      return res.status(400).json({
        success: false,
        message: 'This booking is not eligible for cancellation.',
      })
    }

    if (!booking.paymentId) {
      return res.status(400).json({
        success: false,
        message: 'Original payment reference is missing. Please contact support.',
      })
    }

    // FIX: Accept older payment documents without refundStatus.

    const payment = await Payment.findOne({
      booking: booking._id,
      customer: req.user._id,
      razorpayPaymentId: booking.paymentId,
      status: 'successful',
      $or: [
        { refundStatus: 'not_requested' },
        { refundStatus: { $exists: false } },
      ],
    })

    console.log('Refund lookup:', {
      bookingId: booking._id.toString(),
      customerId: req.user._id.toString(),
      bookingPaymentId: booking.paymentId,
      paymentFound: Boolean(payment),
      paymentStatus: payment?.status,
      refundStatus: payment?.refundStatus,
    })

    if (!payment) {
      return res.status(409).json({
        success: false,
        message: 'Payment record not found or a refund has already been requested.',
      })
    }

    const razorpay = getRazorpayInstance()

    const razorpayPayment = await razorpay.payments.fetch(
      payment.razorpayPaymentId
    )

    if (razorpayPayment.status !== 'captured') {
      return res.status(400).json({
        success: false,
        message: 'The original payment is not captured. A refund cannot be initiated.',
      })
    }

    // Atomically claim the refund request.

    const claimedPayment = await Payment.findOneAndUpdate(
      {
        _id: payment._id,
        status: 'successful',
        $or: [
          { refundStatus: 'not_requested' },
          { refundStatus: { $exists: false } },
        ],
      },
      {
        $set: {
          status: 'refund_pending',
          refundStatus: 'pending',
          refundAmount: payment.amount,
          refundReceipt: `parkhub_${booking._id}`,
        },
      },
      { new: true }
    )

    if (!claimedPayment) {
      return res.status(409).json({
        success: false,
        message: 'A refund request is already being processed.',
      })
    }

    // Cancel booking and mark refund as pending.

    const cancelledBooking = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
        customer: req.user._id,
        bookingStatus: 'confirmed',
        paymentStatus: 'paid',
        startTime: { $gt: new Date() },
      },
      {
        $set: {
          bookingStatus: 'cancelled',
          paymentStatus: 'refund_pending',
          cancelledAt: new Date(),
          cancellationReason: cleanReason,
        },
      },
      { new: true }
    )

    if (!cancelledBooking) {
      await Payment.findByIdAndUpdate(payment._id, {
        $set: {
          status: 'successful',
          refundStatus: 'not_requested',
        },
        $unset: {
          refundAmount: 1,
          refundReceipt: 1,
        },
      })

      return res.status(409).json({
        success: false,
        message: 'Booking status changed. Please refresh and try again.',
      })
    }

    try {
      const refund = await razorpay.payments.refund(
        payment.razorpayPaymentId,
        {
          amount: Math.round(payment.amount * 100),
          notes: {
            bookingId: booking._id.toString(),
            customerId: req.user._id.toString(),
            reason: cleanReason || 'Customer requested cancellation',
          },
          receipt: `parkhub_${booking._id}`,
        }
      )

      const refundProcessed = refund.status === 'processed'

      await Payment.findByIdAndUpdate(payment._id, {
        $set: {
          refundId: refund.id,
          refundStatus: refundProcessed ? 'processed' : 'pending',
          status: refundProcessed ? 'refunded' : 'refund_pending',
          ...(refundProcessed ? { refundedAt: new Date() } : {}),
        },
      })

      if (refundProcessed) {
        await Booking.findByIdAndUpdate(booking._id, {
          $set: {
            paymentStatus: 'refunded',
          },
        })
      }

      const updatedBooking = await Booking.findById(booking._id)

      return res.status(200).json({
        success: true,
        message: refundProcessed
          ? 'Booking cancelled and refund processed successfully.'
          : 'Booking cancelled. Your refund request has been submitted and is being processed.',
        data: {
          booking: updatedBooking,
          refund: {
            refundId: refund.id,
            amount: payment.amount,
            status: refundProcessed ? 'processed' : 'pending',
          },
        },
      })
    } catch (refundError) {
      console.error('Razorpay refund diagnostic:', {
        message: refundError.message,
        statusCode: refundError.statusCode,
        error: refundError.error,
        response: refundError.response?.data,
      })

      await Payment.findByIdAndUpdate(payment._id, {
        $set: {
          status: 'refund_failed',
          refundStatus: 'failed',
        },
      })

      return res.status(502).json({
        success: false,
        message: 'Booking was cancelled, but the refund could not be confirmed. Please contact support before retrying.',
        data: {
          bookingId: booking._id,
          refundStatus: 'failed',
        },
      })
    }
  } catch (error) {
    console.error('Cancel booking error:', error)

    if (error.message === 'RAZORPAY_CREDENTIALS_MISSING') {
      return res.status(500).json({
        success: false,
        message: 'Razorpay credentials are not configured.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to cancel booking.',
    })
  }
}
