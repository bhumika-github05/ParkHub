
import api from './api'

// Create a new parking booking
export const createBooking = async (bookingDetails) => {
  const response = await api.post('/bookings', bookingDetails)

  return response.data
}

// Check parking slot availability
export const checkAvailability = async (availabilityDetails) => {
  const response = await api.get('/bookings/availability', {
    params: availabilityDetails,
  })

  return response.data
}
