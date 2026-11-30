
import express from 'express'

import {
  createParkingSlot,
  getParkingSlotsByLocation,
  getParkingSlotById,
  updateParkingSlot,
  deleteParkingSlot,
} from '../controllers/parkingSlotController.js'

import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

// Public routes
router.get('/location/:locationId', getParkingSlotsByLocation)
router.get('/:id', getParkingSlotById)

// Admin-only routes
router.post('/', protect, authorize('admin'), createParkingSlot)
router.put('/:id', protect, authorize('admin'), updateParkingSlot)
router.delete('/:id', protect, authorize('admin'), deleteParkingSlot)

export default router
