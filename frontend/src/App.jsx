
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import { ThemeProvider } from './context/ThemeContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import FindParking from './pages/FindParking'

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/find-parking" element={<FindParking />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
