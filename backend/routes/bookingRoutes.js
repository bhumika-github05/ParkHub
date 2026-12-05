
import express from 'express'

import {
  checkAvailability,
  createBooking,
} from '../controllers/bookingController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// Check parking slot availability
router.get('/availability', checkAvailability)

// Create a booking (login required)
router.post('/', protect, createBooking)

export default router
