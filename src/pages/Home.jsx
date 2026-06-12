import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

const STATS = [
  { value: '500+', label: 'Vehicles' },
  { value: '50+',  label: 'Cities' },
  { value: '10K+', label: 'Happy Customers' },
  { value: '5★',   label: 'Avg Rating' },
]

const TYPES = [
  { type: 'SUV',      icon: '🏔️', desc: 'Off-road & highway' },
  { type: 'MUV',      icon: '👨‍👩‍👧‍👦', desc: 'Family road trips' },
  { type: 'Sedan',    icon: '🏙️', desc: 'City & business' },
  { type: 'Electric', icon: '⚡', desc: 'Eco-friendly rides' },
]

const WHY = [
  { icon: '🛡️', title: 'Fully Insured',    desc: 'All vehicles have comprehensive coverage so you can drive worry-free.' },
  { icon: '🔧', title: 'Well Maintained',  desc: 'Maintenance records available for every vehicle on the platform.' },
  { icon: '💳', title: 'Secure Payments',  desc: 'Powered by Razorpay. Your payment data is always safe with us.' },
  { icon: '⭐', title: 'Verified Reviews', desc: 'Only real renters can leave reviews — no fake ratings, ever.' },
  { icon: '📱', title: 'Easy Booking',     desc: 'Select your dates, pick your car, and pay — done in under 2 minutes.' },
  { icon: '🚗', title: 'Wide Selection',   desc: 'From Innova Crysta to Fortuner — find the car that fits your trip.' },
]

export default function Home() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()
    const p = new URLSearchParams()
    if (search) p.set('search', search)
    if (city)   p.set('city', city)
    navigate(`/vehicles?${p.toString()}`)
  }

  return (
    <div>
      {/* ─── Hero ─── */}
      <section className="relative bg-dark min-h-[88vh] flex items-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920&h=1080&fit=crop)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-dark via-dark-800 to-dark-900 opacity-90" />

        <div className="relative max-w-7xl mx-auto px-4 py-24 text-center text-white w-full">
          <span className="inline-flex items-center gap-2 bg-primary/20 border border-primary/30 px-4 py-1.5 rounded-full text-primary text-sm font-medium mb-6">
            🇮🇳 India's #1 Vehicle Rental Platform
          </span>

          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
            Your Perfect Ride,<br />
            <span className="text-primary">Anywhere in India</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-12">
            Book premium vehicles at unbeatable prices. Innova Crysta, Hyundai Creta,
            Kia Seltos and more — pick up your keys today.
          </p>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="bg-white rounded-2xl p-2.5 flex flex-col md:flex-row gap-2 max-w-3xl mx-auto shadow-2xl"
          >
            <input
              className="flex-1 px-5 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/30 text-gray-900 text-sm"
              placeholder="🔍  Search make or model..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/30 text-gray-700 bg-white text-sm"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="">📍 All Cities</option>
              {['Chennai', 'Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad', 'Pune', 'Kolkata'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button type="submit" className="btn-primary whitespace-nowrap">
              Search Vehicles
            </button>
          </form>

          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-2xl mx-auto">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-extrabold text-primary">{s.value}</div>
                <div className="text-gray-400 text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Browse by type ─── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-dark">Browse by Type</h2>
            <p className="text-gray-500 mt-2 text-lg">Find the right vehicle for every occasion</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {TYPES.map(({ type, icon, desc }) => (
              <button
                key={type}
                onClick={() => navigate(`/vehicles?type=${type}`)}
                className="group p-8 rounded-2xl border-2 border-gray-100 hover:border-primary hover:bg-primary/5 transition-all duration-300 text-center"
              >
                <div className="text-5xl mb-3 group-hover:scale-110 transition-transform duration-300">{icon}</div>
                <h3 className="font-bold text-lg text-dark group-hover:text-primary transition-colors">{type}</h3>
                <p className="text-gray-400 text-sm mt-1">{desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Why us ─── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-dark">Why Choose DriveIndia?</h2>
            <p className="text-gray-500 mt-2 text-lg">Everything you need for a smooth rental experience</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {WHY.map((w) => (
              <div key={w.title} className="card p-7 hover:-translate-y-1 transition-transform duration-300">
                <div className="text-4xl mb-4">{w.icon}</div>
                <h3 className="font-bold text-xl mb-2 text-dark">{w.title}</h3>
                <p className="text-gray-500 leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-20 bg-primary">
        <div className="max-w-4xl mx-auto px-4 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">Ready to Hit the Road?</h2>
          <p className="text-xl text-white/80 mb-8">
            Join thousands of happy customers and book your ride today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/vehicles')}
              className="bg-white text-primary px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition-colors text-lg"
            >
              Browse Vehicles
            </button>
            <button
              onClick={() => navigate('/register')}
              className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold hover:bg-white/10 transition-colors text-lg"
            >
              Create Free Account
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
