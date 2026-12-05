
import mongoose from 'mongoose'
import Booking from '../models/Booking.js'
import ParkingSlot from '../models/ParkingSlot.js'
import ParkingLocation from '../models/ParkingLocation.js'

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

    const pendingExpiryTime = new Date(Date.now() - 15 * 60 * 1000)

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

    if (typeof vehicleNumber !== 'string' || !vehicleNumber.trim()) {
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

      // Update the slot document to coordinate concurrent booking attempts.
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
// 5. CANCEL CUSTOMER BOOKING
// ==========================================

export const cancelBooking = async (req, res) => {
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

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      })
    }

    if (booking.bookingStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending bookings can currently be cancelled.',
      })
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'A paid booking requires the refund process.',
      })
    }

    booking.bookingStatus = 'cancelled'
    await booking.save()

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      data: booking,
    })
  } catch (error) {
    console.error('Cancel booking error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to cancel booking.',
    })
  }
}
