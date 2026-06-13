import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import API from '../../utils/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import toast from 'react-hot-toast'

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = () => resolve(true)
    s.onerror = () => resolve(false)
    document.body.appendChild(s)
  })

function Stars({ rating, size = 'md' }) {
  const cls = size === 'sm' ? 'w-3 h-3' : 'w-5 h-5'
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map((n) => (
        <svg key={n} className={`${cls} ${n <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </div>
  )
}

export default function VehicleDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [vehicle, setVehicle]   = useState(null)
  const [reviews, setReviews]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [activeImg, setActiveImg] = useState(0)

  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate]     = useState(null)
  const [pickup, setPickup]       = useState('')
  const [bookLoading, setBookLoading] = useState(false)

  useEffect(() => {
    Promise.all([API.get(`/vehicles/${id}`), API.get(`/reviews/vehicle/${id}`)])
      .then(([vRes, rRes]) => { setVehicle(vRes.data.vehicle); setReviews(rRes.data.reviews) })
      .catch(() => { toast.error('Vehicle not found'); navigate('/vehicles') })
      .finally(() => setLoading(false))
  }, [id])

  const totalDays   = startDate && endDate ? Math.ceil((endDate - startDate) / 86400000) : 0
  const totalAmount = totalDays * (vehicle?.pricePerDay || 0)

 const handleBook = async () => {
  if (!user) { toast.error('Please login to book'); navigate('/login'); return }
  if (totalDays < 1) { toast.error('Select valid pickup and return dates'); return }

  setBookLoading(true)
  try {
    
    const { data: bookingResponse } = await API.post('/bookings', {
      vehicleId: id,
      startDate,
      endDate,
      pickupLocation: pickup || vehicle?.location?.address,
    })

    const bookingId = bookingResponse.booking._id  // ✅ correct

    
    const { data: order } = await API.post('/payments/create-order', {
      bookingId: bookingId  // ✅ passing correct ID now
    })


    const loaded = await loadRazorpay()
    if (!loaded) { toast.error('Payment gateway failed to load'); setBookLoading(false); return }

    
    const rzp = new window.Razorpay({
      key: order.key,
      amount: order.order.amount,
      currency: 'INR',
      name: 'DriveIndia Rentals',
      description: `${vehicle.make} ${vehicle.model} — ${totalDays} days`,
      order_id: order.order.id,
      handler: async (response) => {
        try {
          await API.post('/payments/verify', { ...response, bookingId: bookingId })
          toast.success('🎉 Payment successful! Booking confirmed.')
          navigate(`/bookings/${bookingId}`)  // ✅ correct ID
        } catch { toast.error('Payment verification failed') }
      },
      prefill: { name: user.name, email: user.email },
      theme: { color: '#e94560' },
      modal: { ondismiss: () => setBookLoading(false) },
    })
    rzp.open()

  } catch (err) {
    toast.error(err.response?.data?.message || 'Booking failed')
    setBookLoading(false)
  }
}
  if (loading) return <div className="flex justify-center py-20 text-4xl">⏳</div>
  if (!vehicle) return null

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Left column ── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Gallery */}
          <div className="card">
            <div className="relative h-80 md:h-96">
              <img
                src={vehicle.images?.[activeImg] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=900&h=600&fit=crop'}
                alt={`${vehicle.make} ${vehicle.model}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="bg-dark/80 text-white px-3 py-1 rounded-full text-sm backdrop-blur-sm">{vehicle.type}</span>
                <span className={vehicle.isAvailable ? 'badge-available' : 'badge-cancelled'}>
                  {vehicle.isAvailable ? '✅ Available' : '❌ Unavailable'}
                </span>
              </div>
            </div>
            {vehicle.images?.length > 1 && (
              <div className="flex gap-3 p-4 overflow-x-auto">
                {vehicle.images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)}
                    className={`w-20 h-14 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-colors ${activeImg === i ? 'border-primary' : 'border-transparent'}`}>
                    <img src={img} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="card p-6">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h1 className="text-3xl font-bold text-dark">{vehicle.make} {vehicle.model}</h1>
                <p className="text-gray-500">{vehicle.year} • {vehicle.registrationNumber}</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary">₹{vehicle.pricePerDay?.toLocaleString('en-IN')}</div>
                <div className="text-gray-400 text-sm">per day</div>
              </div>
            </div>

            {vehicle.averageRating > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <Stars rating={vehicle.averageRating} />
                <span className="font-semibold">{vehicle.averageRating}</span>
                <span className="text-gray-400 text-sm">({vehicle.totalReviews} reviews)</span>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
              {[
                { icon: '⛽', label: 'Fuel',         value: vehicle.fuelType },
                { icon: '⚙️', label: 'Transmission', value: vehicle.transmission },
                { icon: '👥', label: 'Seats',         value: `${vehicle.seatingCapacity} persons` },
                { icon: '📍', label: 'City',          value: vehicle.location?.city },
              ].map((s) => (
                <div key={s.label} className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <div className="text-xs text-gray-400">{s.label}</div>
                  <div className="text-sm font-semibold text-dark mt-0.5">{s.value}</div>
                </div>
              ))}
            </div>

            <p className="text-gray-600 leading-relaxed mb-5">{vehicle.description}</p>

            {vehicle.features?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {vehicle.features.map((f) => (
                  <span key={f} className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">✓ {f}</span>
                ))}
              </div>
            )}
          </div>

          {/* Maintenance */}
          {vehicle.maintenanceRecords?.length > 0 && (
            <div className="card p-6">
              <h3 className="font-bold text-lg text-dark mb-4">🔧 Maintenance History</h3>
              <div className="space-y-3">
                {vehicle.maintenanceRecords.map((r, i) => (
                  <div key={i} className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                    <span className="text-primary text-xl mt-0.5">📅</span>
                    <div>
                      <p className="font-semibold text-sm">{r.description}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(r.date).toLocaleDateString('en-IN')} • {r.serviceCenter}
                        {r.cost ? ` • ₹${r.cost.toLocaleString('en-IN')}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="card p-6">
            <h3 className="font-bold text-xl text-dark mb-4">Customer Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p className="text-gray-400 text-center py-6">No reviews yet. Book and be the first!</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r._id} className="border-b border-gray-100 pb-4 last:border-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {r.user?.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-dark">{r.user?.name}</p>
                        <p className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                      </div>
                      <Stars rating={r.rating} size="sm" />
                    </div>
                    <p className="text-gray-600 text-sm">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Booking card ── */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h3 className="font-bold text-xl text-dark mb-5">Book this Vehicle</h3>

            <div className="space-y-4 mb-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">📅 Pickup Date</label>
                <DatePicker
                  selected={startDate}
                  onChange={(d) => { setStartDate(d); if (endDate && d >= endDate) setEndDate(null) }}
                  minDate={new Date()}
                  placeholderText="Select pickup date"
                  dateFormat="dd/MM/yyyy"
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">📅 Return Date</label>
                <DatePicker
                  selected={endDate}
                  onChange={setEndDate}
                  minDate={startDate ? new Date(startDate.getTime() + 86400000) : new Date()}
                  placeholderText="Select return date"
                  dateFormat="dd/MM/yyyy"
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">📍 Pickup Location</label>
                <input className="input" placeholder="Enter address" value={pickup} onChange={(e) => setPickup(e.target.value)} />
              </div>
            </div>

            {totalDays > 0 && (
              <div className="bg-gray-50 rounded-xl p-4 mb-5 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">₹{vehicle.pricePerDay?.toLocaleString('en-IN')} × {totalDays} days</span>
                  <span className="font-medium">₹{(vehicle.pricePerDay * totalDays).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-base">
                  <span>Total</span>
                  <span className="text-primary">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            <button
              onClick={handleBook}
              disabled={!vehicle.isAvailable || bookLoading}
              className="btn-primary w-full text-base py-3.5"
            >
              {bookLoading ? '⏳ Processing...' : vehicle.isAvailable ? '🚗 Book & Pay via Razorpay' : '❌ Not Available'}
            </button>

            <p className="text-xs text-gray-400 text-center mt-3">100% Secure • Free cancellation 24hr before pickup</p>
          </div>
        </div>
      </div>
    </div>
  )
}
