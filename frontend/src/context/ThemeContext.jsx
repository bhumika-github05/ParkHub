
import { createContext, useContext, useEffect, useState } from 'react'

// Create theme context
const ThemeContext = createContext()

// Theme provider
export function ThemeProvider({ children }) {

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('parkhub-theme')

    if (savedTheme) {
      return savedTheme
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  })

  // Apply theme and save preference
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')

    localStorage.setItem('parkhub-theme', theme)
  }, [theme])

  // Switch between themes
  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light'
    )
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

// Custom hook to access theme
export function useTheme() {
  return useContext(ThemeContext)
}
