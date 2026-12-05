
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
// import testRoutes from './routes/testRoutes.js'
import parkingLocationRoutes from './routes/parkingLocationRoutes.js'
import parkingSlotRoutes from './routes/parkingSlotRoutes.js'
import bookingRoutes from './routes/bookingRoutes.js'

dotenv.config()

const app = express()

// Security middleware
app.use(helmet())

// Allow requests from our React frontend
app.use(
  cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  })
)

// Parse incoming JSON data
app.use(express.json())

// Authentication routes
app.use('/api/auth', authRoutes)
// app.use('/api/test', testRoutes)

app.use('/api/parking-locations', parkingLocationRoutes)

app.use('/api/parking-slots', parkingSlotRoutes)

app.use('/api/bookings', bookingRoutes)



// Basic rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
})

app.use('/api', limiter)

// Welcome route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to ParkHub API!',
    version: '1.0.0',
  })
})

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ParkHub server is running.',
  })
})

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found.',
  })
})

// Start server
const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()

  app.listen(PORT, () => {
    console.log(`ParkHub server running on http://localhost:${PORT}`)
  })
}

startServer()