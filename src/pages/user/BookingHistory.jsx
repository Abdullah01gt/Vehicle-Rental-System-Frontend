// BookingHistory.jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import API from '../../utils/api.js'

const statusClass = {
  pending:   'badge-pending',
  confirmed: 'badge-confirmed',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
}

export default function BookingHistory() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('all')

  useEffect(() => {
    API.get('/bookings/my').then((r) => { setBookings(r.data.bookings); setLoading(false) })
  }, [])

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter)

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-dark">My Bookings</h1>
        <p className="text-gray-500 mt-1">{bookings.length} total bookings</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all','pending','confirmed','completed','cancelled'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors capitalize
              ${filter === s ? 'bg-primary text-white border-primary' : 'bg-white border-gray-200 text-gray-600 hover:border-primary'}`}>
            {s}
          </button>
        ))}
      </div>

      {loading ? <p className="text-center py-12 text-gray-400">Loading...</p>
        : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🚗</p>
            <h3 className="text-xl font-bold text-dark mb-2">No bookings</h3>
            <Link to="/vehicles" className="btn-primary mt-4 inline-block">Browse Vehicles</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((b) => (
              <Link key={b._id} to={`/bookings/${b._id}`}
                className="card flex gap-4 p-4 hover:shadow-md transition-shadow items-center">
                <img
                  src={b.vehicle?.images?.[0] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=200&h=150&fit=crop'}
                  className="w-28 h-20 object-cover rounded-xl flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-dark">{b.vehicle?.make} {b.vehicle?.model} ({b.vehicle?.year})</h3>
                  <p className="text-gray-500 text-sm mt-0.5">
                    📅 {new Date(b.startDate).toLocaleDateString('en-IN')} → {new Date(b.endDate).toLocaleDateString('en-IN')} ({b.totalDays}d)
                  </p>
                  <p className={`text-xs mt-1 font-medium ${b.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                    {b.paymentStatus === 'paid' ? '✅ Paid' : '⏳ Payment pending'}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={statusClass[b.status] || 'badge-pending'}>{b.status}</span>
                  <p className="font-bold text-dark mt-1">₹{b.totalAmount?.toLocaleString('en-IN')}</p>
                </div>
              </Link>
            ))}
          </div>
        )
      }
    </div>
  )
}
