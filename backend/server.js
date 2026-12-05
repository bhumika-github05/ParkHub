
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'

import connectDB from './config/db.js'

import authRoutes from './routes/authRoutes.js'
import parkingLocationRoutes from './routes/parkingLocationRoutes.js'
import parkingSlotRoutes from './routes/parkingSlotRoutes.js'
import bookingRoutes from './routes/bookingRoutes.js'
import paymentRoutes from './routes/paymentRoutes.js'

dotenv.config()

const app = express()

// ==========================================
// SECURITY MIDDLEWARE
// ==========================================

app.use(helmet())

// Allow requests from React frontend
app.use(
  cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  })
)

// Parse incoming JSON data
app.use(express.json())

// ==========================================
// API ROUTES
// ==========================================

app.use('/api/auth', authRoutes)

app.use('/api/parking-locations', parkingLocationRoutes)

app.use('/api/parking-slots', parkingSlotRoutes)

app.use('/api/bookings', bookingRoutes)

app.use('/api/payments', paymentRoutes)

// ==========================================
// RATE LIMITING
// ==========================================

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
})

app.use('/api', limiter)

// ==========================================
// WELCOME ROUTE
// ==========================================

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to ParkHub API!',
    version: '1.0.0',
  })
})

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ParkHub server is running.',
  })
})

// ==========================================
// HANDLE UNKNOWN ROUTES
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found.',
  })
})

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await connectDB()

    app.listen(PORT, () => {
      console.log(`ParkHub server running on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start ParkHub server:', error)
    process.exit(1)
  }
}

startServer()
