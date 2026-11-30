
import { useState } from 'react'
import { Sun, Moon, Menu, X, MapPin } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  const isDark = theme === 'dark'

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Contact', href: '#contact' },
  ]

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl dark:border-slate-700/60 dark:bg-[#071827]/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* ParkHub Logo */}
        <a href="#home" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400 text-slate-950">
            <MapPin size={24} strokeWidth={2.5} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Park<span className="text-cyan-500">Hub</span>
            </h1>
            <p className="text-[10px] tracking-wider text-slate-500 dark:text-slate-400">
              SMART PARKING MANAGEMENT
            </p>
          </div>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition hover:text-cyan-500 dark:text-slate-300 dark:hover:text-cyan-400"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-full border border-slate-200 p-2.5 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-cyan-300 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <a
            href="/login"
            className="hidden rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-cyan-400 hover:text-cyan-600 dark:border-slate-600 dark:text-white dark:hover:border-cyan-400 md:inline-block"
          >
            Log In
          </a>

          <a
            href="/register"
            className="hidden rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 md:inline-block"
          >
            Get Started
          </a>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-slate-700 dark:text-white md:hidden"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-6 py-4 dark:border-slate-700 dark:bg-[#071827] md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block py-3 text-sm font-medium text-slate-700 hover:text-cyan-500 dark:text-slate-300"
            >
              {link.name}
            </a>
          ))}

          <a
            href="/login"
            className="block py-3 text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Log In
          </a>

          <a
            href="/register"
            className="mt-2 block rounded-xl bg-cyan-400 px-4 py-3 text-center font-bold text-slate-950"
          >
            Get Started
          </a>
        </div>
      )}
    </nav>
  )
}

export default Navbar
