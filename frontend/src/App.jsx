
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'

import Dashboard from './pages/Dashboard'
import FindParking from './pages/FindParking'

import ParkingDetails from './pages/customer/ParkingDetails'
import Booking from './pages/customer/Booking'
import Payment from './pages/customer/Payment'
import MyBookings from './pages/customer/MyBookings'

import CustomerLayout from './layouts/CustomerLayout'

import { ThemeProvider } from './context/ThemeContext'

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>

          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer Portal */}
          <Route element={<CustomerLayout />}>

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/find-parking" element={<FindParking />} />

            <Route
              path="/parking-details/:id"
              element={<ParkingDetails />}
            />

            <Route
              path="/booking"
              element={<Booking />}
            />

            <Route
              path="/payment"
              element={<Payment />}
            />

            <Route
              path="/my-bookings"
              element={<MyBookings />}
            />

            {/* Booking History will be connected separately later */}

          </Route>

        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
