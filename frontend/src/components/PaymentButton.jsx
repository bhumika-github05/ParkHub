
import { useState } from 'react'
import { LoaderCircle, CreditCard, AlertCircle } from 'lucide-react'
import { createPaymentOrder, verifyPayment } from '../services/paymentService'

// Load Razorpay's checkout script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    )

    if (existingScript) {
      resolve(true)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'

    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)

    document.body.appendChild(script)
  })
}

function PaymentButton({ bookingId, onPaymentSuccess }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handlePayment = async () => {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      // Load Razorpay checkout
      const scriptLoaded = await loadRazorpayScript()

      if (!scriptLoaded) {
        throw new Error('Unable to load Razorpay Checkout. Check your internet connection.')
      }

      // Request an order from our backend
      const orderResponse = await createPaymentOrder(bookingId)
      const order = orderResponse.data || orderResponse

      if (
        !order.razorpayOrderId ||
        !order.keyId ||
        !order.amount
      ) {
        throw new Error('Incomplete payment order details received from the server.')
      }

      // Configure Razorpay Checkout
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'ParkHub',
        description: 'Parking Booking Payment',
        order_id: order.razorpayOrderId,

        handler: async (razorpayResponse) => {
          try {
            setMessage('Verifying your payment...')

            const verificationResponse = await verifyPayment({
              bookingId,
              razorpay_order_id: razorpayResponse.razorpay_order_id,
              razorpay_payment_id: razorpayResponse.razorpay_payment_id,
              razorpay_signature: razorpayResponse.razorpay_signature,
            })

            const verification =
              verificationResponse.data || verificationResponse

            setMessage('Payment verified successfully!')

            if (onPaymentSuccess) {
              onPaymentSuccess(verification)
            }
          } catch (verificationError) {
            setError(
              verificationError.response?.data?.message ||
              'Payment verification failed. Please contact support before trying again.'
            )
            setMessage('')
          } finally {
            setLoading(false)
          }
        },

        modal: {
          ondismiss: () => {
            setLoading(false)
            setMessage('')
          },
        },

        theme: {
          color: '#06b6d4',
        },
      }

      const razorpay = new window.Razorpay(options)

      razorpay.on('payment.failed', (response) => {
        setError(
          response.error?.description ||
          'Payment failed. Please try again.'
        )
        setLoading(false)
      })

      razorpay.open()
    } catch (paymentError) {
      setError(
        paymentError.response?.data?.message ||
        paymentError.message ||
        'Unable to start payment. Please try again.'
      )
      setLoading(false)
    }
  }

  return (
    <div className="mt-5">
      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {message && (
        <p className="mb-4 text-sm font-semibold text-cyan-600 dark:text-cyan-400">
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={handlePayment}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-3.5 font-bold text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <LoaderCircle size={19} className="animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <CreditCard size={19} />
            Proceed to Payment
          </>
        )}
      </button>
    </div>
  )
}

export default PaymentButton
