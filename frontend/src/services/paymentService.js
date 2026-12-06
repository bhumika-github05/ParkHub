
import api from './api'

// Create a Razorpay payment order
export const createPaymentOrder = async (bookingId) => {
  const response = await api.post('/payments/create-order', {
    bookingId,
  })

  return response.data
}

// Verify payment after successful checkout
export const verifyPayment = async (paymentDetails) => {
  const response = await api.post('/payments/verify', paymentDetails)

  return response.data
}
