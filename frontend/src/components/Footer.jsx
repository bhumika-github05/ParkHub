
import { ParkingCircle, ArrowUpRight } from 'lucide-react'

function Footer() {
  const currentYear = new Date().getFullYear()

  const footerLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Find Parking', href: '#search' },
  ]

  return (
    <footer className="border-t border-slate-200 bg-white px-6 py-12 text-slate-700 transition-colors duration-300 dark:border-slate-800 dark:bg-[#040F1B] dark:text-slate-300">

      <div className="mx-auto max-w-7xl">

        {/* Main Footer Content */}
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">

          {/* ParkHub Branding */}
          <div className="max-w-sm">

            <a href="#home" className="inline-flex items-center gap-3">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400 text-[#071827]">
                <ParkingCircle size={29} strokeWidth={2.3} />
              </div>

              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Park<span className="text-cyan-500">Hub</span>
                </h2>

                <p className="text-[10px] font-semibold tracking-widest text-slate-500 dark:text-slate-400">
                  SMART PARKING MANAGEMENT
                </p>
              </div>

            </a>

            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-500 dark:text-slate-400">
              Your Parking, One Platform. Discover parking facilities,
              reserve your space and enjoy a smarter parking experience.
            </p>

          </div>

          {/* Quick Navigation */}
          <div>

            <h3 className="mb-5 text-base font-bold text-slate-900 dark:text-white">
              Quick Navigation
            </h3>

            <ul className="space-y-4">

              {footerLinks.map((link) => (
                <li key={link.name}>

                  <a
                    href={link.href}
                    className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-400"
                  >
                    {link.name}
                    <ArrowUpRight size={14} />
                  </a>

                </li>
              ))}

            </ul>

          </div>

          {/* Platform Information */}
          <div>

            <h3 className="mb-5 text-base font-bold text-slate-900 dark:text-white">
              About ParkHub
            </h3>

            <p className="max-w-xs text-sm leading-7 text-slate-500 dark:text-slate-400">
              A smart parking management platform designed to simplify
              parking discovery, reservations and facility management.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              Smarter Parking Experience
            </div>

          </div>

        </div>

        {/* Divider */}
        <div className="my-10 border-t border-slate-200 dark:border-slate-800" />

        {/* Copyright */}
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">

          <p className="text-sm text-slate-500 dark:text-slate-400">
            © {currentYear} ParkHub. All rights reserved.
          </p>

          <a
            href="#home"
            className="text-sm font-semibold text-cyan-600 transition hover:text-cyan-500 dark:text-cyan-400"
          >
            Back to top ↑
          </a>

        </div>

      </div>

    </footer>
  )
}

export default Footer
