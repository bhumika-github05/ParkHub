
import { useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ParkingSlot from '../components/ParkingSlot'

import {
  CarFront,
  Bike,
  MapPin,
  Search,
  Clock,
  ShieldCheck,
  CalendarDays,
  ArrowRight,
  Zap,
  Navigation,
  ArrowUpRight,
} from 'lucide-react'

function Home() {
  const [vehicle, setVehicle] = useState('Car')
  const [location, setLocation] = useState('')
  const [parkingDate, setParkingDate] = useState('')
  const [searchMessage, setSearchMessage] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()

    if (!location.trim()) {
      setSearchMessage('Please enter a parking location.')
      return
    }

    if (!parkingDate) {
      setSearchMessage('Please select your parking date.')
      return
    }

    setSearchMessage(
      `Searching for ${vehicle} parking near ${location} on ${parkingDate}...`
    )
  }

  const features = [
    {
      icon: Navigation,
      title: 'Find Your Destination',
      description:
        'Discover registered parking facilities around your destination with location-based search.',
      number: '01',
    },
    {
      icon: ShieldCheck,
      title: 'Reserve With Confidence',
      description:
        'Choose your preferred parking space and reserve it for your planned visit.',
      number: '02',
    },
    {
      icon: Zap,
      title: 'A Smarter Experience',
      description:
        'Save time with organized bookings, digital payments and convenient parking management.',
      number: '03',
    },
  ]

  const steps = [
    {
      number: '01',
      title: 'Discover',
      description:
        'Enter your destination and explore available parking facilities.',
    },
    {
      number: '02',
      title: 'Choose',
      description:
        'Select your vehicle, preferred slot and parking duration.',
    },
    {
      number: '03',
      title: 'Park',
      description:
        'Confirm your reservation and enjoy a smoother parking experience.',
    },
  ]

  return (
    <div className="min-h-screen overflow-hidden bg-[#F4F8FC] text-slate-900 transition-colors duration-300 dark:bg-[#071827] dark:text-white">

      <Navbar />

      {/* HERO SECTION */}
      <section id="home" className="relative overflow-hidden">

        <div className="pointer-events-none absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full bg-cyan-300/20 blur-[120px] dark:bg-cyan-400/10" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">

          {/* HERO CONTENT */}
          <div className="relative z-10">

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-700 dark:text-cyan-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-500" />
              THE FUTURE OF SMART PARKING
            </div>

            <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.12] tracking-tight md:text-7xl">
              Parking,
              <span className="block text-cyan-500">
                Without the
              </span>
              Uncertainty.
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-slate-600 dark:text-slate-400 md:text-lg">
              Your destination is waiting. Find parking, reserve
              your space and manage every journey with ParkHub.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">

              <a
                href="#search"
                className="group inline-flex items-center gap-3 rounded-xl bg-cyan-400 px-7 py-4 font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-1 hover:bg-cyan-300"
              >
                Find Your Parking
                <ArrowUpRight size={20} />
              </a>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-4 font-semibold transition hover:border-cyan-500 dark:border-slate-700 dark:hover:border-cyan-400"
              >
                Explore ParkHub
                <ArrowRight size={18} />
              </a>

            </div>

            <div className="mt-10 flex flex-wrap gap-7 text-sm text-slate-600 dark:text-slate-400">

              <span className="flex items-center gap-2">
                <ShieldCheck size={19} className="text-cyan-500" />
                Secure Reservations
              </span>

              <span className="flex items-center gap-2">
                <Clock size={19} className="text-cyan-500" />
                Time-Saving
              </span>

            </div>

          </div>

          {/* PARKING DASHBOARD VISUAL */}
          <div className="relative mx-auto w-full max-w-xl">

            <div className="absolute -inset-5 rounded-[40px] bg-cyan-400/10 blur-3xl" />

            <div className="relative rounded-[30px] border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-[#102B40] md:p-7">

              {/* Dashboard Header */}
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    PARKHUB / DASHBOARD
                  </p>

                  <h2 className="mt-2 text-2xl font-bold">
                    Parking Overview
                  </h2>
                </div>

                <div className="rounded-2xl bg-cyan-400/15 p-3 text-cyan-600 dark:text-cyan-300">
                  <CarFront size={30} />
                </div>

              </div>

              {/* Parking Slot Preview */}
              <div className="mt-7 rounded-2xl bg-[#071827] p-5 text-white">

                <div className="flex items-center justify-between">

                  <div>
                    <p className="text-sm text-slate-400">
                      Parking facility preview
                    </p>

                    <h3 className="mt-1 text-xl font-bold">
                      Your space awaits.
                    </h3>
                  </div>

                  <MapPin className="text-cyan-400" size={25} />

                </div>

                <div className="mt-7 grid grid-cols-3 gap-3">

                  {['P1', 'P2', 'P3', 'P4', 'P5', 'P6'].map(
                    (slot, index) => (
                      <ParkingSlot
                        key={slot}
                        slot={slot}
                        occupied={index === 2 || index === 4}
                      />
                    )
                  )}

                </div>

                {/* Slot Legend */}
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">

                  <span className="flex items-center gap-2 text-slate-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                    Available
                  </span>

                  <span className="flex items-center gap-2 text-slate-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    Occupied
                  </span>

                </div>

                <p className="mt-3 text-[10px] text-slate-500">
                  Illustrative parking layout
                </p>

              </div>

              {/* Information Cards */}
              <div className="mt-5 grid grid-cols-2 gap-3">

                <div className="min-w-0 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Booking experience
                  </p>

                  <p className="mt-2 text-base font-bold">
                    Simple & Secure
                  </p>
                </div>

                <div className="min-w-0 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Platform access
                  </p>

                  <p className="mt-2 text-base font-bold">
                    Anytime, Anywhere
                  </p>
                </div>

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* SEARCH SECTION */}
      <section
        id="search"
        className="relative mx-auto max-w-7xl scroll-mt-24 px-6 py-16"
      >

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 dark:border-slate-700 dark:bg-[#102B40] dark:shadow-black/20 md:p-10">

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
                START YOUR JOURNEY
              </p>

              <h2 className="mt-2 text-3xl font-extrabold">
                Where are you going?
              </h2>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Find a parking facility near your destination.
              </p>
            </div>

            <div className="hidden rounded-2xl bg-cyan-400/10 p-4 text-cyan-600 dark:text-cyan-300 sm:block">
              <Navigation size={30} />
            </div>

          </div>

          <form onSubmit={handleSearch}>

            <div className="grid gap-6 md:grid-cols-3">

              {/* LOCATION */}
              <div>
                <label className="mb-3 block text-sm font-bold">
                  Destination
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-cyan-500 dark:border-slate-600 dark:bg-[#071827]">

                  <MapPin className="shrink-0 text-cyan-500" size={21} />

                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter city or location"
                    className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-slate-400"
                  />

                </div>
              </div>

              {/* VEHICLE */}
              <div>
                <label className="mb-3 block text-sm font-bold">
                  Select Vehicle
                </label>

                <div className="flex gap-3">

                  <button
                    type="button"
                    onClick={() => setVehicle('Car')}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-4 font-semibold transition ${
                      vehicle === 'Car'
                        ? 'border-cyan-500 bg-cyan-400/15 text-cyan-700 dark:text-cyan-300'
                        : 'border-slate-200 text-slate-500 dark:border-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <CarFront size={20} />
                    Car
                  </button>

                  <button
                    type="button"
                    onClick={() => setVehicle('Bike')}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-4 font-semibold transition ${
                      vehicle === 'Bike'
                        ? 'border-cyan-500 bg-cyan-400/15 text-cyan-700 dark:text-cyan-300'
                        : 'border-slate-200 text-slate-500 dark:border-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Bike size={20} />
                    Bike
                  </button>

                </div>
              </div>

              {/* DATE */}
              <div>
                <label className="mb-3 block text-sm font-bold">
                  Parking Date
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-cyan-500 dark:border-slate-600 dark:bg-[#071827]">

                  <CalendarDays className="shrink-0 text-cyan-500" size={21} />

                  <input
                    type="date"
                    value={parkingDate}
                    onChange={(e) => setParkingDate(e.target.value)}
                    min={new Date().toLocaleDateString('en-CA')}
                    className="w-full bg-transparent py-4 text-sm outline-none"
                  />

                </div>
              </div>

            </div>

            <button
              type="submit"
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-cyan-400 py-4 font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:bg-cyan-300"
            >
              <Search size={21} />
              Find Available Parking
              <ArrowRight size={20} />
            </button>

            {searchMessage && (
              <p
                className="mt-4 rounded-xl bg-cyan-400/10 p-3 text-center text-sm text-cyan-700 dark:text-cyan-300"
                role="status"
              >
                {searchMessage}
              </p>
            )}

          </form>

        </div>
      </section>

      {/* FEATURES SECTION */}
      <section
        id="features"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20"
      >

        <div className="max-w-2xl">

          <p className="font-bold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
            THE PARKHUB ADVANTAGE
          </p>

          <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
            Less searching.
            <span className="block text-cyan-500">
              More moving.
            </span>
          </h2>

          <p className="mt-5 leading-8 text-slate-500 dark:text-slate-400">
            ParkHub brings parking discovery, reservations and
            management together in one convenient platform.
          </p>

        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">

          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <div
                key={feature.number}
                className="group rounded-3xl border border-slate-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:border-cyan-400 hover:shadow-xl hover:shadow-cyan-500/10 dark:border-slate-700 dark:bg-[#102B40]"
              >

                <div className="flex items-center justify-between">

                  <div className="rounded-2xl bg-cyan-400/15 p-4 text-cyan-600 dark:text-cyan-300">
                    <Icon size={29} />
                  </div>

                  <span className="text-4xl font-extrabold text-slate-200 dark:text-slate-700">
                    {feature.number}
                  </span>

                </div>

                <h3 className="mt-7 text-xl font-bold">
                  {feature.title}
                </h3>

                <p className="mt-4 leading-7 text-slate-500 dark:text-slate-400">
                  {feature.description}
                </p>

                <div className="mt-6 flex items-center gap-2 text-sm font-bold text-cyan-600 transition group-hover:gap-3 dark:text-cyan-400">
                  Discover more
                  <ArrowRight size={17} />
                </div>

              </div>
            )
          })}

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="scroll-mt-24 bg-slate-100 py-20 dark:bg-[#0B2031]"
      >

        <div className="mx-auto max-w-7xl px-6">

          <div className="text-center">

            <p className="font-bold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
              THREE SIMPLE STEPS
            </p>

            <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
              Your parking journey,
              <span className="block text-cyan-500">
                made easier.
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-500 dark:text-slate-400">
              From discovering a facility to confirming your space,
              ParkHub keeps the process simple.
            </p>

          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">

            {steps.map((step, index) => (
              <div
                key={step.number}
                className="relative rounded-3xl border border-slate-200 bg-white p-8 dark:border-slate-700 dark:bg-[#102B40]"
              >

                <span className="text-5xl font-extrabold text-cyan-500/30">
                  {step.number}
                </span>

                <h3 className="mt-7 text-2xl font-bold">
                  {step.title}
                </h3>

                <p className="mt-4 leading-7 text-slate-500 dark:text-slate-400">
                  {step.description}
                </p>

                {index !== 2 && (
                  <div className="absolute right-7 top-10 hidden text-cyan-500 md:block">
                    <ArrowRight size={25} />
                  </div>
                )}

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="mx-auto max-w-7xl px-6 py-20">

        <div className="relative overflow-hidden rounded-[30px] bg-[#071827] px-7 py-14 text-center text-white md:px-16 md:py-20">

          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-cyan-400/20 blur-[100px]" />

          <div className="relative">

            <p className="font-bold uppercase tracking-[0.2em] text-cyan-400">
              YOUR NEXT JOURNEY STARTS HERE
            </p>

            <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">
              Stop searching for parking.
              <span className="block text-cyan-400">
                Start moving smarter.
              </span>
            </h2>

            <a
              href="#search"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-cyan-400 px-7 py-4 font-bold text-slate-950 transition hover:-translate-y-1 hover:bg-cyan-300"
            >
              Find Your Parking
              <ArrowUpRight size={20} />
            </a>

          </div>

        </div>
      </section>

      <Footer />

    </div>
  )
}

export default Home
