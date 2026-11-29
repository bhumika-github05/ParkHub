
import mongoose from 'mongoose'
import ParkingLocation from '../models/ParkingLocation.js'

// 1. Add a new parking facility
export const createParkingLocation = async (req, res) => {
  try {
    const {
      name,
      address,
      city,
      state,
      country,
      coordinates,
      description,
      amenities,
    } = req.body

    if (
      !name ||
      !address ||
      !city ||
      !state ||
      !coordinates?.coordinates ||
      coordinates.coordinates.length !== 2
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required parking location details.',
      })
    }

    const [longitude, latitude] = coordinates.coordinates

    if (
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid longitude and latitude.',
      })
    }

    const parkingLocation = await ParkingLocation.create({
      name,
      address,
      city,
      state,
      country,
      coordinates: {
        type: 'Point',
        coordinates: [longitude, latitude],
      },
      description,
      amenities,
    })

    return res.status(201).json({
      success: true,
      message: 'Parking facility created successfully.',
      data: parkingLocation,
    })
  } catch (error) {
    console.error('Create parking location error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to create parking facility.',
    })
  }
}

// 2. Get all active parking facilities
export const getAllParkingLocations = async (req, res) => {
  try {
    const locations = await ParkingLocation.find({
      isActive: true,
    }).sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: locations.length,
      data: locations,
    })
  } catch (error) {
    console.error('Get parking locations error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve parking facilities.',
    })
  }
}

// 3. Search parking facilities by city
export const getParkingLocationsByCity = async (req, res) => {
  try {
    const city = req.query.city?.trim()

    if (!city) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a city name.',
      })
    }

    const locations = await ParkingLocation.find({
      city: { $regex: `^${city}$`, $options: 'i' },
      isActive: true,
    }).sort({ name: 1 })

    return res.status(200).json({
      success: true,
      count: locations.length,
      data: locations,
    })
  } catch (error) {
    console.error('Search parking locations error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to search parking facilities.',
    })
  }
}

// 4. Get one parking facility by ID
export const getParkingLocationById = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parking facility ID.',
      })
    }

    const location = await ParkingLocation.findOne({
      _id: id,
      isActive: true,
    })

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Parking facility not found.',
      })
    }

    return res.status(200).json({
      success: true,
      data: location,
    })
  } catch (error) {
    console.error('Get parking location error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve parking facility.',
    })
  }
}

// 5. Find nearby parking facilities
export const getNearbyParkingLocations = async (req, res) => {
  try {
    const longitude = Number(req.query.longitude)
    const latitude = Number(req.query.latitude)
    const maxDistance = Number(req.query.maxDistance || 5000)

    if (
      req.query.longitude === undefined ||
      req.query.latitude === undefined ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90 ||
      !Number.isFinite(maxDistance) ||
      maxDistance <= 0 ||
      maxDistance > 50000
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid coordinates and a distance up to 50 km.',
      })
    }

    const locations = await ParkingLocation.find({
      coordinates: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          $maxDistance: maxDistance,
        },
      },
      isActive: true,
    })

    return res.status(200).json({
      success: true,
      count: locations.length,
      data: locations,
    })
  } catch (error) {
    console.error('Nearby parking search error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to find nearby parking facilities.',
    })
  }
}

// 6. Update a parking facility
export const updateParkingLocation = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parking facility ID.',
      })
    }

    const allowedFields = [
      'name',
      'address',
      'city',
      'state',
      'country',
      'coordinates',
      'description',
      'amenities',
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

    // Validate coordinates if they are being updated
    if (updates.coordinates) {
      const coords = updates.coordinates.coordinates

      if (
        updates.coordinates.type !== 'Point' ||
        !Array.isArray(coords) ||
        coords.length !== 2 ||
        !Number.isFinite(coords[0]) ||
        !Number.isFinite(coords[1]) ||
        coords[0] < -180 ||
        coords[0] > 180 ||
        coords[1] < -90 ||
        coords[1] > 90
      ) {
        return res.status(400).json({
          success: false,
          message: 'Please provide valid geographical coordinates.',
        })
      }
    }

    const location = await ParkingLocation.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    )

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Parking facility not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Parking facility updated successfully.',
      data: location,
    })
  } catch (error) {
    console.error('Update parking location error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to update parking facility.',
    })
  }
}

// 7. Delete a parking facility (soft delete)
export const deleteParkingLocation = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parking facility ID.',
      })
    }

    const location = await ParkingLocation.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    )

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Parking facility not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Parking facility deactivated successfully.',
    })
  } catch (error) {
    console.error('Delete parking location error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to delete parking facility.',
    })
  }
}
