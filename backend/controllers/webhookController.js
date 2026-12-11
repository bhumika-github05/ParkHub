
import crypto from 'crypto'

import Payment from '../models/Payment.js'
import Booking from '../models/Booking.js'
import WebhookEvent from '../models/WebhookEvent.js'

// ==========================================
// VERIFY RAZORPAY WEBHOOK SIGNATURE
// ==========================================

const verifyWebhookSignature = (rawBody, signature) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET

  if (!webhookSecret) {
    throw new Error('RAZORPAY_WEBHOOK_SECRET_MISSING')
  }

  if (
    !Buffer.isBuffer(rawBody) ||
    typeof signature !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return false
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest()

  const receivedSignature = Buffer.from(signature, 'hex')

  return (
    receivedSignature.length === expectedSignature.length &&
    crypto.timingSafeEqual(receivedSignature, expectedSignature)
  )
}

// ==========================================
// RAZORPAY WEBHOOK HANDLER
// ==========================================

export const handleRazorpayWebhook = async (req, res) => {
  let storedEventId = null

  try {
    const signature = req.headers['x-razorpay-signature']
    const eventId = req.headers['x-razorpay-event-id']

    // Validate raw request body
    if (!Buffer.isBuffer(req.body)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook request body.',
      })
    }

    // Verify Razorpay signature
    const isValid = verifyWebhookSignature(req.body, signature)

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Razorpay webhook signature.',
      })
    }

    if (!eventId || typeof eventId !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Razorpay event ID is missing.',
      })
    }

    // Parse JSON only after signature verification
    let webhookData

    try {
      webhookData = JSON.parse(req.body.toString('utf8'))
    } catch {
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook JSON payload.',
      })
    }

    const eventType = webhookData.event

    // We only process refund-related events here
    const supportedEvents = [
      'refund.created',
      'refund.processed',
      'refund.failed',
    ]

    if (!supportedEvents.includes(eventType)) {
      return res.status(200).json({
        success: true,
        message: 'Event received. No action required.',
      })
    }

    const refund = webhookData.payload?.refund?.entity

    if (!refund?.id || !refund?.payment_id) {
      return res.status(400).json({
        success: false,
        message: 'Refund details are missing from the webhook.',
      })
    }

    // --------------------------------------
    // PREVENT DUPLICATE WEBHOOK PROCESSING
    // --------------------------------------

    try {
      await WebhookEvent.create({
        eventId,
        eventType,
      })

      storedEventId = eventId
    } catch (error) {
      if (error.code === 11000) {
        return res.status(200).json({
          success: true,
          message: 'Duplicate webhook event already processed.',
        })
      }

      throw error
    }

    // --------------------------------------
    // FIND ORIGINAL PAYMENT
    // --------------------------------------

    const payment = await Payment.findOne({
      razorpayPaymentId: refund.payment_id,
    })

    if (!payment) {
      throw new Error(
        `Payment record not found for ${refund.payment_id}`
      )
    }

    // --------------------------------------
    // EVENT 1: REFUND CREATED
    // --------------------------------------

    if (eventType === 'refund.created') {
      await Payment.findByIdAndUpdate(payment._id, {
        $set: {
          refundId: refund.id,
          refundStatus: 'pending',
          status: 'refund_pending',
        },
      })
    }

    // --------------------------------------
    // EVENT 2: REFUND PROCESSED
    // --------------------------------------

    if (eventType === 'refund.processed') {
      await Payment.findByIdAndUpdate(payment._id, {
        $set: {
          refundId: refund.id,
          refundAmount: refund.amount / 100,
          refundStatus: 'processed',
          status: 'refunded',
          refundedAt: new Date(),
        },
      })

      const updatedBooking = await Booking.findOneAndUpdate(
        {
          paymentId: refund.payment_id,
          bookingStatus: 'cancelled',
        },
        {
          $set: {
            paymentStatus: 'refunded',
          },
        },
        { new: true }
      )

      if (!updatedBooking) {
        console.warn(
          'Refund processed, but matching cancelled booking was not found:',
          refund.payment_id
        )
      }

      console.log(
        `ParkHub refund processed successfully: ${refund.id}`
      )
    }

    // --------------------------------------
    // EVENT 3: REFUND FAILED
    // --------------------------------------

    if (eventType === 'refund.failed') {
      await Payment.findByIdAndUpdate(payment._id, {
        $set: {
          refundId: refund.id,
          refundStatus: 'failed',
          status: 'refund_failed',
        },
      })

      console.error(
        `Razorpay refund failed: ${refund.id}`
      )
    }

    return res.status(200).json({
      success: true,
      message: `${eventType} webhook processed successfully.`,
    })
  } catch (error) {
    console.error('Razorpay webhook error:', error)

    // Remove the event record if processing failed.
    // This allows Razorpay to retry the notification.
    if (storedEventId) {
      await WebhookEvent.deleteOne({
        eventId: storedEventId,
      }).catch((deleteError) => {
        console.error(
          'Failed to remove incomplete webhook event:',
          deleteError
        )
      })
    }

    if (error.message === 'RAZORPAY_WEBHOOK_SECRET_MISSING') {
      return res.status(500).json({
        success: false,
        message: 'Razorpay webhook secret is not configured.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to process Razorpay webhook.',
    })
  }
}
