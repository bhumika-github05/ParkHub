
import mongoose from 'mongoose'
import ParkingSlot from '../models/ParkingSlot.js'
import ParkingLocation from '../models/ParkingLocation.js'

// Create a new parking slot
export const createParkingSlot = async (req, res) => {
  try {
    const {
      location,
      slotNumber,
      slotType,
      pricePerHour,
    } = req.body

    // Check required fields
    if (!location || !slotNumber || !slotType || pricePerHour === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required slot details.',
      })
    }

    // Validate parking location ID
    if (!mongoose.isValidObjectId(location)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parking location ID.',
      })
    }

    // Check whether parking facility exists
    const parkingLocation = await ParkingLocation.findOne({
      _id: location,
      isActive: true,
    })

    if (!parkingLocation) {
      return res.status(404).json({
        success: false,
        message: 'Parking facility not found or inactive.',
      })
    }

    // Validate hourly price
    if (!Number.isFinite(pricePerHour) || pricePerHour < 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid hourly price.',
      })
    }

    // Create parking slot
    const parkingSlot = await ParkingSlot.create({
      location,
      slotNumber,
      slotType,
      pricePerHour,
    })

    return res.status(201).json({
      success: true,
      message: 'Parking slot created successfully.',
      data: parkingSlot,
    })
  } catch (error) {
    console.error('Create parking slot error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This slot number already exists at this facility.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create parking slot.',
    })
  }
}



// Get all parking slots for a particular parking facility
export const getParkingSlotsByLocation = async (req, res) => {
  try {
    const { locationId } = req.params

    // Validate parking location ID
    if (!mongoose.isValidObjectId(locationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parking location ID.',
      })
    }

    // Check whether the facility exists
    const parkingLocation = await ParkingLocation.findOne({
      _id: locationId,
      isActive: true,
    })

    if (!parkingLocation) {
      return res.status(404).json({
        success: false,
        message: 'Parking facility not found.',
      })
    }

    // Retrieve all active slots for this facility
    const slots = await ParkingSlot.find({
      location: locationId,
      isActive: true,
    }).sort({ slotNumber: 1 })

    return res.status(200).json({
      success: true,
      count: slots.length,
      data: slots,
    })
  } catch (error) {
    console.error('Get parking slots error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve parking slots.',
    })
  }
}


 // Get a particular parking slot by ID
export const getParkingSlotById = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parking slot ID.',
      })
    }

    const slot = await ParkingSlot.findOne({
      _id: id,
      isActive: true,
    }).populate('location', 'name address city')

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Parking slot not found.',
      })
    }

    return res.status(200).json({
      success: true,
      data: slot,
    })
  } catch (error) {
    console.error('Get parking slot error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve parking slot.',
    })
  }
}


 // Update parking slot details
export const updateParkingSlot = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parking slot ID.',
      })
    }

    const allowedFields = [
      'slotNumber',
      'slotType',
      'pricePerHour',
      'isActive',
    ]

    const updates = {}

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field]
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update.',
      })
    }

    if (
      updates.pricePerHour !== undefined &&
      (!Number.isFinite(updates.pricePerHour) || updates.pricePerHour < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid hourly price.',
      })
    }

    const slot = await ParkingSlot.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    )

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Parking slot not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Parking slot updated successfully.',
      data: slot,
    })
  } catch (error) {
    console.error('Update parking slot error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This slot number already exists at this facility.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update parking slot.',
    })
  }
}


 // Deactivate a parking slot (soft delete)
export const deleteParkingSlot = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parking slot ID.',
      })
    }

    const slot = await ParkingSlot.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    )

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Parking slot not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Parking slot deactivated successfully.',
    })
  } catch (error) {
    console.error('Delete parking slot error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to deactivate parking slot.',
    })
  }
}

