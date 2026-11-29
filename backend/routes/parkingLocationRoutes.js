
import express from 'express'

import {
  createParkingLocation,
  getAllParkingLocations,
  getParkingLocationsByCity,
  getParkingLocationById,
  getNearbyParkingLocations,
  updateParkingLocation,
  deleteParkingLocation,
} from '../controllers/parkingLocationController.js'

import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

// Public routes
router.get('/', getAllParkingLocations)
router.get('/search', getParkingLocationsByCity)
router.get('/nearby', getNearbyParkingLocations)
router.get('/:id', getParkingLocationById)

// Admin-only routes
router.post('/', protect, authorize('admin'), createParkingLocation)
router.put('/:id', protect, authorize('admin'), updateParkingLocation)
router.delete('/:id', protect, authorize('admin'), deleteParkingLocation)

export default router
