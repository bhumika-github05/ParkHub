
import { ParkingCircle } from 'lucide-react'

function Footer() {
  return (
    <footer className="bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-center">

        <div>
          <div className="flex items-center gap-2 text-2xl font-extrabold">
            <ParkingCircle className="text-blue-400" />

            Park<span className="text-blue-400">Hub</span>
          </div>

          <p className="mt-3 text-sm text-slate-400">
            Your Parking, One Platform.
          </p>
        </div>

        <p className="text-sm text-slate-400">
          © {new Date().getFullYear()} ParkHub. All rights reserved.
        </p>

      </div>
    </footer>
  )
}

export default Footer
