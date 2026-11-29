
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
  CheckCircle2,
} from 'lucide-react'

function Home() {
  const [vehicle, setVehicle] = useState('Car')
  const [location, setLocation] = useState('')
  const [searchMessage, setSearchMessage] = useState('')

  // Handle parking search form
  const handleSearch = (e) => {
    e.preventDefault()

    if (!location.trim()) {
      setSearchMessage('Please enter a parking location.')
      return
    }

    setSearchMessage(
      `Searching for ${vehicle} parking near ${location}...`
    )
  }

  // Features displayed on the home page
  const features = [
    {
      icon: MapPin,
      title: 'Easy Location Search',
      description: 'Find parking spaces near your destination.',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Reservations',
      description: 'Reserve your parking space in advance.',
    },
    {
      icon: Clock,
      title: 'Save Your Time',
      description: 'Avoid searching for parking after arrival.',
    },
  ]

  // Steps explaining how ParkHub works
  const steps = [
    {
      number: '01',
      title: 'Search',
      description: 'Enter your destination and find nearby parking.',
    },
    {
      number: '02',
      title: 'Select',
      description: 'Choose your preferred parking space and time.',
    },
    {
      number: '03',
      title: 'Book',
      description: 'Confirm your booking and enjoy hassle-free parking.',
    },
  ]

  return (
    <div className="min-h-screen bg-white text-slate-900">

      {/* Reusable Navigation Component */}
      <Navbar />

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden bg-slate-950">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">

          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
              <CheckCircle2 size={16} />
              Smart Parking Made Simple
            </div>

            <h1 className="text-4xl font-extrabold leading-tight text-white md:text-6xl">
              Parking Made
              <span className="block text-blue-400">
                Simple & Smart.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
              Find, reserve and manage parking spaces with ease.
              ParkHub makes your parking experience faster,
              smarter and stress-free.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#search"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white hover:bg-blue-700"
              >
                Find Parking <ArrowRight size={19} />
              </a>

              <a
                href="#how-it-works"
                className="rounded-xl border border-slate-600 px-6 py-3.5 font-semibold text-white hover:bg-slate-800"
              >
                Learn More
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-7 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <ShieldCheck className="text-blue-400" size={19} />
                Secure Booking
              </span>

              <span className="flex items-center gap-2">
                <Clock className="text-blue-400" size={19} />
                Save Time
              </span>
            </div>
          </div>

          {/* Parking Slot Preview */}
          <div className="flex justify-center">
            <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">
                    Welcome to
                  </p>
                  <h2 className="text-2xl font-bold text-white">
                    ParkHub
                  </h2>
                </div>

                <div className="rounded-xl bg-blue-500/20 p-3 text-blue-400">
                  <CarFront size={32} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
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

              <div className="mt-5 flex justify-between text-xs text-slate-300">
                <span>Available slots</span>
                <span className="font-bold text-green-400">
                  4 / 6
                </span>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* Parking Search Section */}
      <section
        id="search"
        className="relative mx-auto -mt-1 max-w-6xl px-6 py-12"
      >
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xl md:p-8">

          <h2 className="mb-6 text-2xl font-bold">
            Find Your Parking Space
          </h2>

          <form onSubmit={handleSearch}>
            <div className="grid gap-5 md:grid-cols-3">

              {/* Location Input */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-600">
                  Parking Location
                </label>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4">
                  <MapPin className="text-blue-600" size={20} />

                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter your location"
                    className="w-full py-3.5 outline-none"
                  />
                </div>
              </div>

              {/* Vehicle Selection */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-600">
                  Vehicle Type
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setVehicle('Car')}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-3.5 font-semibold ${
                      vehicle === 'Car'
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <CarFront size={19} /> Car
                  </button>

                  <button
                    type="button"
                    onClick={() => setVehicle('Bike')}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-3.5 font-semibold ${
                      vehicle === 'Bike'
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Bike size={19} /> Bike
                  </button>
                </div>
              </div>

              {/* Parking Date */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-600">
                  Parking Date
                </label>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4">
                  <CalendarDays className="text-blue-600" size={20} />

                  <input
                    type="date"
                    className="w-full py-3.5 outline-none"
                  />
                </div>
              </div>

            </div>

            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 font-bold text-white hover:bg-blue-700"
            >
              <Search size={20} /> Search Parking
            </button>

            {searchMessage && (
              <p
                className="mt-3 text-center text-sm text-blue-600"
                role="status"
              >
                {searchMessage}
              </p>
            )}

          </form>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-16">

        <div className="text-center">
          <p className="font-bold uppercase tracking-widest text-blue-600">
            Why ParkHub?
          </p>

          <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
            Parking Made Effortless
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Everything you need for a convenient and reliable
            parking experience.
          </p>
        </div>

        <div className="mt-12 grid gap-7 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-100 p-8 transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="mb-5 inline-flex rounded-xl bg-blue-50 p-4 text-blue-600">
                  <Icon size={28} />
                </div>

                <h3 className="text-xl font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-500">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>

      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-6">

          <div className="text-center">
            <p className="font-bold uppercase tracking-widest text-blue-600">
              Simple Process
            </p>

            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              How ParkHub Works
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl bg-white p-8 shadow-sm"
              >
                <span className="text-4xl font-extrabold text-blue-200">
                  {step.number}
                </span>

                <h3 className="mt-5 text-xl font-bold">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Reusable Footer Component */}
      <Footer />

    </div>
  )
}

export default Home
