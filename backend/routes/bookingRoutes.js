
import express from 'express'

import {
  checkAvailability,
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
} from '../controllers/bookingController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// Check parking slot availability (public)
router.get('/availability', checkAvailability)

// All routes below require customer authentication
router.post('/', protect, createBooking)

// Get logged-in customer's bookings
router.get('/my-bookings', protect, getMyBookings)

// Get a single booking
router.get('/:id', protect, getBookingById)

// Cancel a booking
router.patch('/:id/cancel', protect, cancelBooking)

export default router
