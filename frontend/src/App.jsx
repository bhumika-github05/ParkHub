
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import { ThemeProvider } from './context/ThemeContext'
import Login from './pages/Login'

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<h1>Registration Page</h1>} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
