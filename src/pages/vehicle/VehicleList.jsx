import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import API from '../../utils/api.js'
import VehicleCard from '../../components/vehicle/VehicleCard.jsx'

const CITIES        = ['Chennai', 'Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad', 'Pune', 'Kolkata']
const VEHICLE_TYPES = ['SUV', 'Sedan', 'Hatchback', 'MUV', 'Luxury', 'Electric', 'Van']
const FUEL_TYPES    = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG']

export default function VehicleList() {
  const [searchParams] = useSearchParams()
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading]   = useState(true)
  const [total, setTotal]       = useState(0)
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState({
    search:       searchParams.get('search') || '',
    city:         searchParams.get('city')   || '',
    type:         searchParams.get('type')   || '',
    fuelType:     '',
    transmission: '',
    minPrice:     '',
    maxPrice:     '',
  })

  useEffect(() => { fetchVehicles() }, [filters])

  const fetchVehicles = async () => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
      const { data } = await API.get('/vehicles', { params })
      setVehicles(data.vehicles)
      setTotal(data.total)
    } catch (err) { console.error(err) }
    setLoading(false)
  }

  const set = (key, val) => setFilters((p) => ({ ...p, [key]: val }))
  const clear = () => setFilters({ search: '', city: '', type: '', fuelType: '', transmission: '', minPrice: '', maxPrice: '' })

  const Filters = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-dark">Filters</h3>
        <button onClick={clear} className="text-primary text-sm hover:underline">Clear all</button>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-1.5">Search</label>
        <input className="input text-sm" placeholder="Make, model..." value={filters.search} onChange={(e) => set('search', e.target.value)} />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-1.5">City</label>
        <select className="input text-sm" value={filters.city} onChange={(e) => set('city', e.target.value)}>
          <option value="">All cities</option>
          {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-2">Vehicle Type</label>
        <div className="space-y-1.5">
          {['', ...VEHICLE_TYPES].map((t) => (
            <label key={t} className="flex items-center gap-2 cursor-pointer text-sm hover:text-primary">
              <input type="radio" name="type" value={t} checked={filters.type === t}
                onChange={() => set('type', t)} className="accent-primary" />
              {t || 'All types'}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-1.5">Fuel Type</label>
        <select className="input text-sm" value={filters.fuelType} onChange={(e) => set('fuelType', e.target.value)}>
          <option value="">All</option>
          {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-1.5">Transmission</label>
        <select className="input text-sm" value={filters.transmission} onChange={(e) => set('transmission', e.target.value)}>
          <option value="">All</option>
          <option value="Manual">Manual</option>
          <option value="Automatic">Automatic</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-1.5">Price / day (₹)</label>
        <div className="flex gap-2">
          <input className="input text-sm" type="number" placeholder="Min" value={filters.minPrice} onChange={(e) => set('minPrice', e.target.value)} />
          <input className="input text-sm" type="number" placeholder="Max" value={filters.maxPrice} onChange={(e) => set('maxPrice', e.target.value)} />
        </div>
      </div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-dark">Available Vehicles</h1>
          <p className="text-gray-500 mt-1">{total} vehicles found</p>
        </div>
        <button className="md:hidden btn-secondary !py-2" onClick={() => setShowFilters(!showFilters)}>
          🔧 Filters
        </button>
      </div>

      <div className="flex gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-64 flex-shrink-0">
          <div className="card p-5 sticky top-24"><Filters /></div>
        </aside>

        {/* Mobile sidebar overlay */}
        {showFilters && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowFilters(false)} />
            <div className="absolute left-0 top-0 h-full w-72 bg-white p-5 overflow-y-auto">
              <Filters />
            </div>
          </div>
        )}

        {/* Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-48 bg-gray-200" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🚗</p>
              <h3 className="text-xl font-bold text-dark mb-2">No vehicles found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your filters</p>
              <button onClick={clear} className="btn-primary">Clear Filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map((v) => <VehicleCard key={v._id} vehicle={v} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
