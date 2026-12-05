
import crypto from 'crypto'
import mongoose from 'mongoose'
import Razorpay from 'razorpay'

import Booking from '../models/Booking.js'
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
// 1. CREATE RAZORPAY ORDER
// ==========================================

export const createPaymentOrder = async (req, res) => {
  try {
    const { bookingId } = req.body

    // Validate booking ID
    if (!bookingId || !mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid booking ID.',
      })
    }

    // Find booking belonging to logged-in customer
    const booking = await Booking.findOne({
      _id: bookingId,
      customer: req.user._id,
    })

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      })
    }

    // Only pending bookings can be paid
    if (
      booking.bookingStatus !== 'pending' ||
      booking.paymentStatus !== 'pending'
    ) {
      return res.status(400).json({
        success: false,
        message: 'This booking is not eligible for payment.',
      })
    }

    if (booking.totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking amount.',
      })
    }

    const razorpay = getRazorpayInstance()

    // Razorpay accepts amount in paise
    const amountInPaise = Math.round(booking.totalAmount * 100)

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `booking_${booking._id}`,
      notes: {
        bookingId: booking._id.toString(),
        customerId: req.user._id.toString(),
      },
    })

    // Save payment information in MongoDB
    const payment = await Payment.create({
      booking: booking._id,
      customer: req.user._id,
      amount: booking.totalAmount,
      currency: 'INR',
      razorpayOrderId: razorpayOrder.id,
      status: 'created',
    })

    return res.status(201).json({
      success: true,
      message: 'Payment order created successfully.',
      data: {
        paymentId: payment._id,
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        bookingId: booking._id,
      },
    })
  } catch (error) {
    console.error('Create payment order error:', error)

    if (error.message === 'RAZORPAY_CREDENTIALS_MISSING') {
      return res.status(500).json({
        success: false,
        message: 'Razorpay credentials are not configured.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create payment order.',
    })
  }
}


// ==========================================
// 2. VERIFY RAZORPAY PAYMENT
// ==========================================

export const verifyPayment = async (req, res) => {
  let session

  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body

    // Validate required fields
    if (
      !bookingId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all payment verification details.',
      })
    }

    if (!mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID.',
      })
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'Razorpay secret is not configured.',
      })
    }

    // Generate expected Razorpay signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex')

    // Compare signatures securely
    const receivedBuffer = Buffer.from(razorpay_signature, 'hex')
    const expectedBuffer = Buffer.from(expectedSignature, 'hex')

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed.',
      })
    }

    // Find payment order belonging to this customer and booking
    const paymentRecord = await Payment.findOne({
      booking: bookingId,
      customer: req.user._id,
      razorpayOrderId: razorpay_order_id,
    })

    if (!paymentRecord) {
      return res.status(404).json({
        success: false,
        message: 'Payment order not found.',
      })
    }

    // Handle repeated verification requests
    if (paymentRecord.status === 'successful') {
      if (paymentRecord.razorpayPaymentId === razorpay_payment_id) {
        return res.status(200).json({
          success: true,
          message: 'Payment was already verified.',
        })
      }

      return res.status(409).json({
        success: false,
        message: 'This order has already been paid.',
      })
    }

    session = await mongoose.startSession()

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: bookingId,
        customer: req.user._id,
      }).session(session)

      if (!booking) {
        throw new Error('BOOKING_NOT_FOUND')
      }

      if (booking.paymentStatus === 'paid') {
        throw new Error('BOOKING_ALREADY_PAID')
      }

      if (booking.bookingStatus !== 'pending') {
        throw new Error('BOOKING_NOT_PAYABLE')
      }

      const payment = await Payment.findOne({
        _id: paymentRecord._id,
        status: { $ne: 'successful' },
      }).session(session)

      if (!payment) {
        throw new Error('PAYMENT_ALREADY_PROCESSED')
      }

      payment.razorpayPaymentId = razorpay_payment_id
      payment.razorpaySignature = razorpay_signature
      payment.status = 'successful'

      await payment.save({ session })

      // Confirm booking only after signature verification
      booking.paymentStatus = 'paid'
      booking.paymentId = razorpay_payment_id
      booking.bookingStatus = 'confirmed'

      await booking.save({ session })
    })

    return res.status(200).json({
      success: true,
      message: 'Payment verified and booking confirmed successfully.',
      data: {
        bookingId,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        paymentStatus: 'successful',
        bookingStatus: 'confirmed',
      },
    })
  } catch (error) {
    console.error('Verify payment error:', error)

    if (error.message === 'BOOKING_NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      })
    }

    if (
      error.message === 'BOOKING_ALREADY_PAID' ||
      error.message === 'PAYMENT_ALREADY_PROCESSED'
    ) {
      return res.status(409).json({
        success: false,
        message: 'This booking or payment has already been processed.',
      })
    }

    if (error.message === 'BOOKING_NOT_PAYABLE') {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be paid in its current state.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to verify payment.',
    })
  } finally {
    if (session) {
      await session.endSession()
    }
  }
}
