
import { ParkingCircle, Menu } from 'lucide-react'

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        <a href="#" className="flex items-center gap-2">
          <div className="rounded-xl bg-blue-600 p-2 text-white">
            <ParkingCircle size={27} />
          </div>

          <span className="text-2xl font-extrabold tracking-tight">
            Park<span className="text-blue-600">Hub</span>
          </span>
        </a>

        <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <a href="#home" className="hover:text-blue-600">Home</a>
          <a href="#features" className="hover:text-blue-600">Features</a>
          <a href="#how-it-works" className="hover:text-blue-600">How It Works</a>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button className="rounded-lg px-4 py-2 font-semibold text-slate-700 hover:text-blue-600">
            Login
          </button>
          <button className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700">
            Get Started
          </button>
        </div>

        <button className="md:hidden" aria-label="Open navigation menu">
          <Menu size={25} />
        </button>

      </div>
    </nav>
  )
}

export default Navbar
